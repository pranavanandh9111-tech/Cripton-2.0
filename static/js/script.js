
const homePage = document.getElementById("homePage");
const chatPage = document.getElementById("chatPage");
const pageTitle = document.getElementById("pageTitle");
const messages = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

function showHome() {
    homePage.hidden = false;
    chatPage.hidden = true;
    pageTitle.textContent = "COMMAND CENTER";
}

function showChat() {
    homePage.hidden = true;
    chatPage.hidden = false;
    pageTitle.textContent = "AI ASSISTANT";
    userInput.focus();
}

function comingSoon(name) {
    const notice = document.getElementById("notice");
    notice.textContent = name + " is planned for a future update.";
    notice.classList.add("show");

    setTimeout(() => notice.classList.remove("show"), 2500);
}

function addMessage(text, type) {
    const bubble = document.createElement("div");
    bubble.className = "message " + type;

    if (type === "ai") {
        const sender = document.createElement("span");
        sender.className = "sender";
        sender.textContent = "CRIPTON";
        bubble.appendChild(sender);
    }

    const content = document.createElement("div");
    content.textContent = text;
    bubble.appendChild(content);

    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;

    return bubble;
}

async function sendMessage() {
    const message = userInput.value.trim();

    if (!message || sendBtn.disabled) return;

    addMessage(message, "user");
    userInput.value = "";
    sendBtn.disabled = true;

    const loading = addMessage("CRIPTON is thinking...", "ai");

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        loading.lastChild.textContent = data.reply;

    } catch (error) {
        loading.lastChild.textContent = "SYSTEM MESSAGE: " + error.message;
    } finally {
        sendBtn.disabled = false;
        messages.scrollTop = messages.scrollHeight;
        userInput.focus();
    }
}

userInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

async function checkConnection() {
    const dot = document.getElementById("statusDot");
    const text = document.getElementById("statusText");

    try {
        const response = await fetch("/api/health");
        const data = await response.json();

        if (response.ok && data.installed) {
            dot.classList.add("online");
            text.textContent = "AI ENGINE ONLINE";
        } else {
            dot.classList.remove("online");
            text.textContent = "MODEL NOT FOUND";
        }
    } catch {
        dot.classList.remove("online");
        text.textContent = "OLLAMA OFFLINE";
    }
}

checkConnection();
