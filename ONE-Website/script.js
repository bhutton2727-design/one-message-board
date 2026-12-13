const form = document.getElementById("message-form");
const input = document.getElementById("message-input");
const button = document.getElementById("post-button");
const statusLine = document.getElementById("status");
const messagesEl = document.getElementById("messages");
const totalEl = document.getElementById("message-total");
const countEl = document.getElementById("char-count");

input.addEventListener("input", () => {
  countEl.textContent = `${input.value.length} / 1000`;
});

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function renderMessages(messages) {
  messagesEl.replaceChildren();
  totalEl.textContent = `${messages.length} ${messages.length === 1 ? "message" : "messages"}`;
  if (!messages.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Be the first to leave a message.";
    messagesEl.append(empty);
    return;
  }
  for (const item of messages) {
    const article = document.createElement("article");
    article.className = "message";
    const content = document.createElement("p");
    content.className = "message-text";
    content.textContent = item.text;
    const date = document.createElement("time");
    date.className = "message-date";
    date.dateTime = item.createdAt;
    date.textContent = formatDate(item.createdAt);
    article.append(content, date);
    messagesEl.append(article);
  }
}

async function loadMessages() {
  try {
    const response = await fetch("/api/messages", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load messages.");
    const data = await response.json();
    renderMessages(data.messages || []);
  } catch {
    messagesEl.innerHTML = '<div class="empty">ONE could not connect. Please try again shortly.</div>';
    totalEl.textContent = "Connection issue";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    statusLine.textContent = "Write a message first.";
    return;
  }
  button.disabled = true;
  statusLine.textContent = "Adding your message…";
  try {
    const response = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Your message could not be added.");
    input.value = "";
    countEl.textContent = "0 / 1000";
    statusLine.textContent = "Your message is now on ONE.";
    renderMessages(data.messages || []);
  } catch (error) {
    statusLine.textContent = error.message || "Could not connect to ONE. Please try again.";
  } finally {
    button.disabled = false;
  }
});

loadMessages();
setInterval(loadMessages, 10000);
