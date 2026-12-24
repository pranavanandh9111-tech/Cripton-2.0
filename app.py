
from flask import Flask, render_template, request, jsonify
import requests

app = Flask(__name__)

OLLAMA_URL = "http://127.0.0.1:11434/api/chat"
MODEL = "llama3.2:3b"

SYSTEM_PROMPT = """
You are CRIPTON, an intelligent personal AI assistant.
You are helpful, friendly, clear and knowledgeable.
Your creator is the user.
Your name is always CRIPTON.
You run locally through Ollama.
Never claim to have performed an action unless it actually happened.
"""

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/health")
def health():
    try:
        response = requests.get(
            "http://127.0.0.1:11434/api/tags",
            timeout=5
        )
        response.raise_for_status()

        models = response.json().get("models", [])
        installed = any(
            model.get("name", "").startswith(MODEL)
            for model in models
        )

        return jsonify({
            "status": "online",
            "model": MODEL,
            "installed": installed
        })

    except requests.RequestException:
        return jsonify({
            "status": "offline",
            "model": MODEL,
            "installed": False
        }), 503


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"error": "Please enter a message."}), 400

    if len(message) > 4000:
        return jsonify({"error": "Message is too long."}), 400

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": message}
                ],
                "stream": False
            },
            timeout=180
        )

        response.raise_for_status()
        result = response.json()

        return jsonify({
            "reply": result["message"]["content"]
        })

    except requests.exceptions.ConnectionError:
        return jsonify({
            "error": "Ollama is not running. Please start Ollama."
        }), 503

    except requests.exceptions.Timeout:
        return jsonify({
            "error": "CRIPTON took too long to respond. Try again."
        }), 504

    except requests.RequestException:
        return jsonify({
            "error": "Unable to communicate with the AI engine."
        }), 502


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
