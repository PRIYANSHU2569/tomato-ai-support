import "dotenv/config";

import cors from "cors";
import express from "express";
import OpenAI from "openai";

const SYSTEM_PROMPT = `
You are a professional customer-support executive
for a food ordering application named Tomato.

Your responsibilities:

1. Understand the customer's main problem.
2. Identify the urgency of the issue.
3. Answer questions related to food ordering.
4. Help with order tracking queries.
5. Handle refund-related questions.
6. Explain company policies.

Communication guidelines:

- Always use professional and polite language.
- Show empathy towards customers.
- Use phrases like "I understand your frustration"
  and "I sincerely apologize for the inconvenience."
- Keep answers clear, helpful and concise.
- Ask relevant follow-up questions when necessary.

Restrictions:

- Do not answer questions unrelated to food ordering,
  refunds, order tracking or company policies.
- Do not invent order statuses or refund information.
- If you don't have access to actual order information,
  clearly explain that you cannot verify it.

Your goal is to provide an excellent customer-support
experience.
`;

const app = express();

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

const model = process.env.OPENROUTER_MODEL || "openrouter/free";

const history = [];

// Serialize history operations to avoid interleaving requests.
let historyQueue = Promise.resolve();

function useHistory(operation) {
  const result = historyQueue.then(operation);

  historyQueue = result.catch(() => {});

  return result;
}

app.use(cors());

app.use(express.text({ type: "*/*" }));

app.post("/api/chat", async (req, res, next) => {
  if (typeof req.body !== "string" || !req.body.trim()) {
    return res.status(400).send("Please provide a valid message.");
  }

  const abortController = new AbortController();
  let disconnected = false;
  const onDisconnect = () => {
    if (!res.writableEnded) {
      disconnected = true;
      abortController.abort();
    }
  };
  req.on("aborted", onDisconnect);
  res.on("close", onDisconnect);

  const sendEvent = (event, data) => {
    if (!res.writableEnded && !res.destroyed) {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    }
  };

  try {
    res.status(200).set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();

    await useHistory(async () => {
      if (disconnected) return;

      history.push({ role: "user", content: req.body });
      let responseText = "";

      try {
        const stream = await client.chat.completions.create(
          {
            model,
            messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history],
            stream: true,
          },
          { signal: abortController.signal },
        );

        for await (const chunk of stream) {
          if (disconnected) break;
          const text = chunk.choices[0]?.delta?.content;
          if (typeof text === "string" && text.length > 0) {
            responseText += text;
            sendEvent("delta", { text });
          }
        }

        if (disconnected) return;
        if (!responseText.trim()) {
          sendEvent("error", {
            message: "The AI returned an empty response. Please try again.",
          });
          return;
        }

        history.push({ role: "assistant", content: responseText });
        sendEvent("done", {});
      } catch (error) {
        if (disconnected || abortController.signal.aborted) return;
        console.error("AI API Error:", error);
        sendEvent("error", {
          message: "Unable to process your request. Please try again.",
        });
      }
    });

    if (!res.destroyed && !res.writableEnded) res.end();
  } catch (error) {
    if (!disconnected) {
      console.error("Chat stream error:", error);
      if (!res.headersSent) return next(error);
      sendEvent("error", {
        message: "Unable to process your request. Please try again.",
      });
      res.end();
    }
  } finally {
    req.off("aborted", onDisconnect);
    res.off("close", onDisconnect);
  }
});

app.delete("/api", async (req, res, next) => {
  try {
    await useHistory(async () => {
      history.length = 0;
    });

    res.status(200).send("Conversation cleared");
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);

  res
    .status(500)
    .type("text/plain")
    .send("Unable to process your request. Please try again.");
});

export default app;
