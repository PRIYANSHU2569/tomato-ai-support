const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"
).replace(/\/$/, "");

export async function streamMessage(message, { signal, onChunk }) {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "text/plain", Accept: "text/event-stream" },
    body: message,
    signal,
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || "Something went wrong. Please try again.");
  }
  if (!response.body) throw new Error("Streaming is not supported by this browser.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finished = false;
  function processEvent(rawEvent) {
    let eventName = "message";
    const data = [];
    for (const line of rawEvent.split(/\r?\n/)) {
      if (line.startsWith("event:")) eventName = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
    }
    if (!data.length) return false;
    let payload;
    try { payload = JSON.parse(data.join("\n")); }
    catch { throw new Error("The support service returned an invalid response."); }
    if (eventName === "delta") onChunk(payload.text || "");
    if (eventName === "error") throw new Error(payload.message || "Unable to process your request.");
    if (eventName === "done") finished = true;
    return finished;
  }

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";
      for (const event of events) {
        if (processEvent(event)) {
          await reader.cancel();
          return;
        }
      }
      if (done) break;
    }
    if (buffer.trim()) processEvent(buffer);
    if (!finished) throw new Error("The connection ended before the response was complete. Please try again.");
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  }
}

export async function clearConversation() {
  const response = await fetch(`${API_BASE_URL}/api`, { method: "DELETE" });
  const body = await response.text();
  if (!response.ok) throw new Error(body || "Something went wrong. Please try again.");
  return body;
}
