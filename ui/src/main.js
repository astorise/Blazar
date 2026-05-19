import { ChatController } from "./controllers/ChatController.js";
import { installMockChatBackend } from "./services/mockChatBackend.js";
import "./styles.css";

installMockChatBackend();

document.querySelector("#app").innerHTML = `
  <section class="app-shell">
    <header class="app-header">
      <div class="brand-lockup">
        <div class="brand-mark">B</div>
        <div>
          <h1>Blazar Support</h1>
          <p>Graph RAG stream console</p>
        </div>
      </div>
      <div class="status-pill">Streaming ready</div>
    </header>

    <main class="chat-panel" aria-label="Chat conversation">
      <div id="messages" class="message-list" aria-live="polite">
        <article class="message message-user">
          <p>Can you summarize the current Graph RAG delivery path?</p>
        </article>
        <article class="message message-bot">
          <span class="message-author">Blazar</span>
          <p>
            Ask a question to start a streamed response from the local mock endpoint.
          </p>
        </article>
      </div>
    </main>

    <footer class="composer-bar">
      <form id="chat-form" class="composer">
        <input
          id="prompt-input"
          name="prompt"
          autocomplete="off"
          placeholder="Ask about a case, entity, or incident"
        />
        <button id="stop-button" class="secondary-action" type="button" hidden>
          Stop
        </button>
        <button type="submit">Send</button>
      </form>
    </footer>
  </section>
`;

new ChatController({
  form: document.querySelector("#chat-form"),
  input: document.querySelector("#prompt-input"),
  messages: document.querySelector("#messages"),
  stopButton: document.querySelector("#stop-button")
});
