const { App } = require("@slack/bolt");
const Anthropic = require("@anthropic-ai/sdk");
const { SYSTEM_PROMPT } = require("./systemPrompt");

const slack = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN,
});

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Conversation history per user (in-memory, resets on restart)
const conversations = {};

slack.event("message", async ({ event, say }) => {
  // Only respond to direct messages, ignore bot messages
  if (event.channel_type !== "im" || event.bot_id) return;

  const userId = event.user;
  const userText = event.text?.trim();
  if (!userText) return;

  // Init conversation history for this user
  if (!conversations[userId]) conversations[userId] = [];

  // Add user message to history
  conversations[userId].push({ role: "user", content: userText });

  // Keep last 20 messages to avoid token bloat
  if (conversations[userId].length > 20) {
    conversations[userId] = conversations[userId].slice(-20);
  }

  // Show typing indicator
  await say({ text: "..." });

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: conversations[userId],
    });

    const replyText = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    // Add assistant reply to history
    conversations[userId].push({ role: "assistant", content: replyText });

    await say({ text: replyText });
  } catch (err) {
    console.error("Claude API error:", err);
    await say({
      text: "Something went wrong on my end — try again in a moment.",
    });
  }
});

// Handle app mentions in channels (bonus: works if you add it to a channel later)
slack.event("app_mention", async ({ event, say }) => {
  const userId = event.user;
  const userText = event.text.replace(/<@[A-Z0-9]+>/g, "").trim();
  if (!userText) return;

  if (!conversations[userId]) conversations[userId] = [];
  conversations[userId].push({ role: "user", content: userText });
  if (conversations[userId].length > 20) {
    conversations[userId] = conversations[userId].slice(-20);
  }

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: conversations[userId],
    });

    const replyText = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    conversations[userId].push({ role: "assistant", content: replyText });
    await say({ text: replyText });
  } catch (err) {
    console.error("Claude API error:", err);
    await say({ text: "Something went wrong — try again." });
  }
});

(async () => {
  await slack.start();
  console.log("Production agent is running.");
})();
