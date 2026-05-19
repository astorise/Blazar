import { gsap } from "gsap/gsap-core";
import "./styles.css";
import { streamText } from "./streaming.js";

const demoAnswer =
  "Blazar is serving this zero-bloat Graph RAG chat from a FaaS-friendly bundle. Static assets stay immutable, while index.html remains injectable at the edge.";

document.querySelector("#app").innerHTML = `
  <section class="min-h-screen bg-[#f8fafc] text-ink">
    <div class="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-5 sm:px-6 lg:px-8">
      <header class="flex items-center justify-between border-b border-slate-200 pb-4">
        <div class="flex items-center gap-3">
          <div class="grid h-9 w-9 place-items-center rounded bg-ink text-sm font-bold text-white">B</div>
          <div>
            <h1 class="text-base font-semibold leading-tight">Blazar Support</h1>
            <p class="text-xs text-slate-500">Graph RAG stream console</p>
          </div>
        </div>
        <div class="rounded border border-ion/30 bg-ion/10 px-2.5 py-1 text-xs font-medium text-ink">
          FaaS ready
        </div>
      </header>

      <div class="grid flex-1 gap-5 py-5 lg:grid-cols-[280px_1fr]">
        <aside class="hidden border-r border-slate-200 pr-5 lg:block">
          <nav class="space-y-2 text-sm">
            <button class="w-full rounded border border-slate-300 bg-white px-3 py-2 text-left font-medium shadow-sm">Support triage</button>
            <button class="w-full rounded px-3 py-2 text-left text-slate-600 hover:bg-white">Knowledge graph</button>
            <button class="w-full rounded px-3 py-2 text-left text-slate-600 hover:bg-white">Incident history</button>
          </nav>
        </aside>

        <section class="flex min-h-[calc(100vh-8rem)] flex-col overflow-hidden rounded border border-slate-200 bg-white shadow-sm">
          <div id="messages" class="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            <article class="ml-auto max-w-[78%] rounded bg-ink px-4 py-3 text-sm leading-6 text-white">
              Can you summarize the current Graph RAG delivery path?
            </article>
            <article class="max-w-[86%] rounded border border-slate-200 bg-slate-50 px-4 py-3">
              <div class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Blazar</div>
              <p id="stream-output" class="min-h-20 text-sm leading-6 text-slate-800"></p>
            </article>
          </div>

          <form id="chat-form" class="flex gap-3 border-t border-slate-200 p-3 sm:p-4">
            <input
              class="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2 text-sm outline-none ring-ion/30 focus:ring-4"
              name="message"
              autocomplete="off"
              placeholder="Ask about a case, entity, or incident"
            />
            <button class="rounded bg-plasma px-4 py-2 text-sm font-semibold text-white hover:bg-[#d9433b]" type="submit">
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  </section>
`;

const output = document.querySelector("#stream-output");
const form = document.querySelector("#chat-form");

gsap.from("header, aside, section", {
  duration: 0.5,
  y: 12,
  opacity: 0,
  stagger: 0.08,
  ease: "power2.out"
});

await streamText(responseFromText(demoAnswer), {
  onToken: (token) => {
    output.textContent += token;
  },
  delay: 18
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const message = data.get("message")?.toString().trim();
  if (!message) {
    return;
  }

  output.textContent = "";
  form.reset();
  await streamText(
    responseFromText(
      `Received: ${message}. The stream adapter is ready for a backend ReadableStream.`
    ),
    {
      onToken: (token) => {
        output.textContent += token;
      },
      delay: 12
    }
  );
});

function responseFromText(text) {
  return new Response(
    new ReadableStream({
      start(controller) {
        for (const chunk of text.split(/(\s+)/)) {
          controller.enqueue(new TextEncoder().encode(chunk));
        }
        controller.close();
      }
    })
  );
}
