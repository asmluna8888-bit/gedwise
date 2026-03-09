const fs = require("fs");

async function callClaude(prompt) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      temperature: 0.2,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  const data = await res.json();
  return data.content?.[0]?.text || "No response returned.";
}

async function main() {
  const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
  const issue = event.issue;

  const prompt = `
You are an AI Tech Lead.

Read the issue below and propose:

Option A
Option B
Option C

Then give a recommendation.

Issue:
${issue.title}

${issue.body || ""}
`;

  const response = await callClaude(prompt);

  console.log(response);
}

main();
