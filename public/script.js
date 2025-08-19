const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
/**
 * Appends a new message to the chat box and returns the message element.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The text content of the message.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage("user", userMessage);
  input.value = "";

  // Show a "thinking" message and keep a reference to it to update later.
  const thinkingMsgElement = appendMessage("bot", "Gemini is thinking...");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: userMessage }],
      }),
    });

    if (!response.ok) {
      // Handle HTTP errors like 404, 500 etc.
      thinkingMsgElement.textContent = "Failed to get response from server.";
      return;
    }

    const data = await response.json();

    if (data && data.result) {
      // Replace "thinking" message with the actual AI response.
      thinkingMsgElement.textContent = data.result;
    } else {
      // Handle cases where the response is ok, but there's no result.
      thinkingMsgElement.textContent = "Sorry, no response received.";
    }
  } catch (error) {
    // Handle network errors or other exceptions during fetch.
    console.error("Error fetching chat response:", error);
    thinkingMsgElement.textContent = "Failed to get response from server.";
  }
});
