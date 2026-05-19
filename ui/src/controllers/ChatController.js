import { gsap } from "gsap/gsap-core";
import { StreamService } from "../services/StreamService.js";

const scrollThreshold = 48;

export class ChatController {
  constructor({
    form,
    input,
    messages,
    stopButton,
    streamService = new StreamService()
  }) {
    this.form = form;
    this.input = input;
    this.messages = messages;
    this.stopButton = stopButton;
    this.streamService = streamService;
    this.activeBubble = null;
    this.userPinnedToBottom = true;

    this.bindEvents();
  }

  bindEvents() {
    this.messages.addEventListener("scroll", () => {
      this.userPinnedToBottom = this.isNearBottom();
    });

    this.stopButton.addEventListener("click", () => {
      this.streamService.cancel();
    });

    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.submitPrompt();
    });
  }

  submitPrompt() {
    const prompt = this.input.value.trim();
    if (!prompt) {
      return;
    }

    this.appendMessage({ role: "user", text: prompt });
    this.activeBubble = this.appendMessage({ role: "bot", text: "" });
    this.input.value = "";
    this.setStreamingState(true);
    this.scrollToBottom({ immediate: true });

    this.streamService.fetchChatStream(
      prompt,
      (chunk) => {
        this.activeBubble.textContent += chunk;
        if (this.userPinnedToBottom) {
          this.scrollToBottom();
        }
      },
      () => {
        this.setStreamingState(false);
      },
      (error) => {
        this.activeBubble.textContent = `Stream error: ${error.message}`;
        this.setStreamingState(false);
      }
    );
  }

  appendMessage({ role, text }) {
    const fragment = document.createDocumentFragment();
    const article = document.createElement("article");
    const body = document.createElement("p");

    article.className = `message message-${role}`;
    body.textContent = text;

    if (role === "bot") {
      const author = document.createElement("span");
      author.className = "message-author";
      author.textContent = "Blazar";
      article.append(author);
    }

    article.append(body);
    fragment.append(article);
    this.messages.append(fragment);

    return body;
  }

  isNearBottom() {
    const distance =
      this.messages.scrollHeight - this.messages.scrollTop - this.messages.clientHeight;
    return distance <= scrollThreshold;
  }

  scrollToBottom({ immediate = false } = {}) {
    const top = this.messages.scrollHeight;

    if (immediate) {
      this.messages.scrollTop = top;
      return;
    }

    gsap.to(this.messages, {
      scrollTop: top,
      duration: 0.22,
      ease: "power2.out",
      overwrite: true
    });
  }

  setStreamingState(isStreaming) {
    this.stopButton.hidden = !isStreaming;
    this.input.disabled = isStreaming;
  }
}
