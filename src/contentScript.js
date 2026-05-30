const PROVIDERS = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    hosts: ["chatgpt.com", "chat.openai.com"],
    assistantSelectors: ['[data-message-author-role="assistant"]']
  },
  {
    id: "claude",
    name: "Claude",
    hosts: ["claude.ai"],
    assistantSelectors: [
      '[data-testid*="assistant"]',
      '[data-testid*="message"]',
      ".font-claude-message"
    ]
  },
  {
    id: "gemini",
    name: "Gemini",
    hosts: ["gemini.google.com"],
    assistantSelectors: ["message-content", ".model-response-text", "[data-response-index]"]
  },
  {
    id: "copilot",
    name: "Copilot",
    hosts: ["copilot.microsoft.com"],
    assistantSelectors: ['cib-message[type="text"]', ".ac-textBlock"]
  },
  {
    id: "perplexity",
    name: "Perplexity",
    hosts: ["www.perplexity.ai", "perplexity.ai"],
    assistantSelectors: [".prose", "[data-testid*='answer']"]
  },
  {
    id: "poe",
    name: "Poe",
    hosts: ["poe.com"],
    assistantSelectors: ["[class*='Message_botMessage']", "[class*='ChatMessage']"]
  }
];

const provider = detectProvider();
const SUBMIT_DEDUPE_MS = 1600;
const SETTLE_MS = 4500;
const MAX_WAIT_MS = 90000;

let activeInteraction = null;
let lastSubmit = { at: 0, textSignature: "" };
let settleTimer = null;
let maxTimer = null;
let badgeValue = "";

installBadge();
installListeners();
installObserver();

function installListeners() {
  document.addEventListener("keydown", handleKeydown, true);
  document.addEventListener("click", handleClick, true);
}

function installObserver() {
  const observer = new MutationObserver((mutations) => {
    if (!activeInteraction) {
      return;
    }

    activeInteraction.mutationCount += mutations.length;
    scheduleFinalize();
  });

  observer.observe(document.documentElement, {
    childList: true,
    characterData: true,
    subtree: true
  });
}

function handleKeydown(event) {
  if (event.key !== "Enter" || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }

  if (!isComposer(event.target)) {
    return;
  }

  const promptText = readComposerText(event.target);
  beginInteraction(promptText, "enter-key");
}

function handleClick(event) {
  const button = event.target.closest("button,[role='button']");
  if (!button || !isLikelySubmitButton(button)) {
    return;
  }

  const composer = findComposerNear(button) || document.activeElement;
  const promptText = readComposerText(composer);
  beginInteraction(promptText, "send-button");
}

function beginInteraction(promptText, source) {
  const trimmed = normalizeText(promptText);
  if (!trimmed) {
    return;
  }

  const now = Date.now();
  const textSignature = `${trimmed.length}:${trimmed.slice(0, 40)}`;
  if (now - lastSubmit.at < SUBMIT_DEDUPE_MS && lastSubmit.textSignature === textSignature) {
    return;
  }

  lastSubmit = { at: now, textSignature };

  if (activeInteraction) {
    finalizeInteraction("superseded");
  }

  activeInteraction = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    provider: provider.name,
    host: location.host,
    origin: location.origin,
    source,
    method: "assistant-selector-or-dom-delta",
    startedAt: now,
    mutationCount: 0,
    inputTokens: estimateTokens(trimmed),
    bodyTokensBefore: estimateTokens(readPageText()),
    assistantTokensBefore: readAssistantTokens()
  };

  setBadge("Watching response...");
  scheduleFinalize();
  maxTimer = window.setTimeout(() => finalizeInteraction("timeout"), MAX_WAIT_MS);
}

function scheduleFinalize() {
  window.clearTimeout(settleTimer);
  settleTimer = window.setTimeout(() => finalizeInteraction("settled"), SETTLE_MS);
}

function finalizeInteraction(reason) {
  if (!activeInteraction) {
    return;
  }

  const interaction = activeInteraction;
  activeInteraction = null;
  window.clearTimeout(settleTimer);
  window.clearTimeout(maxTimer);

  const assistantDelta = readAssistantTokens() - interaction.assistantTokensBefore;
  const bodyDelta = estimateTokens(readPageText()) - interaction.bodyTokensBefore;
  const outputTokens = Math.max(0, assistantDelta, bodyDelta - interaction.inputTokens);
  const durationMs = Date.now() - interaction.startedAt;
  const confidence = confidenceFor(interaction.mutationCount, outputTokens, assistantDelta);

  chrome.runtime.sendMessage(
    {
      type: "record-interaction",
      payload: {
        ...interaction,
        outputTokens,
        durationMs,
        confidence,
        method: assistantDelta > 0 ? "assistant-selector" : "dom-text-delta",
        source: `${interaction.source}:${reason}`
      }
    },
    (response) => {
      if (!response?.ok || !response.record) {
        setBadge("Estimate unavailable");
        return;
      }

      const record = response.record;
      badgeValue = `${formatWater(record.waterMl)} water`;
      setBadge(badgeValue);
      showToast(record);
    }
  );
}

function detectProvider() {
  const match = PROVIDERS.find((candidate) => {
    return candidate.hosts.some((host) => location.hostname === host || location.hostname.endsWith(`.${host}`));
  });

  return match || {
    id: "generic",
    name: "LLM",
    hosts: [location.hostname],
    assistantSelectors: []
  };
}

function isComposer(target) {
  if (!target || !(target instanceof Element)) {
    return false;
  }

  return Boolean(target.closest("textarea,[contenteditable='true'],[role='textbox']"));
}

function readComposerText(target) {
  if (!target || !(target instanceof Element)) {
    return "";
  }

  const composer = target.closest("textarea,[contenteditable='true'],[role='textbox']") || target;
  if (composer instanceof HTMLTextAreaElement || composer instanceof HTMLInputElement) {
    return composer.value;
  }

  return composer.textContent || "";
}

function findComposerNear(button) {
  const root = button.closest("form,main,body") || document;
  const candidates = Array.from(root.querySelectorAll("textarea,[contenteditable='true'],[role='textbox']"));
  const withText = candidates.filter((candidate) => normalizeText(readComposerText(candidate)));
  return withText.at(-1) || candidates.at(-1) || null;
}

function isLikelySubmitButton(button) {
  const text = `${button.getAttribute("aria-label") || ""} ${button.getAttribute("title") || ""} ${button.textContent || ""}`;
  const label = text.toLowerCase();
  const type = (button.getAttribute("type") || "").toLowerCase();

  return (
    type === "submit" ||
    /\b(send|submit|ask|search|arrow up|up arrow|generate)\b/.test(label) ||
    Boolean(button.querySelector("svg")) && !/\b(stop|cancel|copy|share|thumb|like|dislike|retry)\b/.test(label)
  );
}

function readAssistantTokens() {
  const text = provider.assistantSelectors
    .flatMap((selector) => Array.from(document.querySelectorAll(selector)))
    .filter(isVisible)
    .map((node) => node.innerText || node.textContent || "")
    .join("\n");

  return estimateTokens(text);
}

function readPageText() {
  return document.body?.innerText || "";
}

function estimateTokens(text) {
  const normalized = normalizeText(text);
  if (!normalized) {
    return 0;
  }

  const charEstimate = normalized.length / 4;
  const wordEstimate = normalized.split(/\s+/).length * 1.35;
  return Math.ceil(Math.max(charEstimate, wordEstimate));
}

function normalizeText(text) {
  return String(text || "").replace(/\s+/g, " ").trim();
}

function confidenceFor(mutationCount, outputTokens, assistantDelta) {
  if (assistantDelta > 0 && outputTokens > 20) {
    return "medium";
  }

  if (mutationCount > 8 && outputTokens > 0) {
    return "low";
  }

  return "very low";
}

function installBadge() {
  const host = document.createElement("div");
  host.id = "llm-footprint-lens-root";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
      }

      .badge {
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 2147483647;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-height: 32px;
        max-width: min(320px, calc(100vw - 32px));
        padding: 7px 10px;
        border: 1px solid rgba(17, 24, 39, 0.14);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.94);
        color: #111827;
        box-shadow: 0 8px 28px rgba(17, 24, 39, 0.16);
        font: 12px/1.2 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        letter-spacing: 0;
        backdrop-filter: blur(12px);
      }

      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #0f766e;
        flex: 0 0 auto;
      }

      .text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    </style>
    <div class="badge" title="PromptPrint estimate">
      <span class="dot"></span>
      <span class="text">PromptPrint active</span>
    </div>
  `;
  document.documentElement.appendChild(host);
}

function setBadge(text) {
  const badge = document.querySelector("#llm-footprint-lens-root")?.shadowRoot?.querySelector(".text");
  if (badge) {
    badge.textContent = text || badgeValue || "PromptPrint active";
  }
}

function showToast(record) {
  const root = document.querySelector("#llm-footprint-lens-root")?.shadowRoot;
  const badge = root?.querySelector(".badge");
  if (!badge) {
    return;
  }

  badge.title = `Estimated ${formatWater(record.waterMl)}, ${formatCarbon(record.co2eGrams)}, ${Math.round(record.totalTokens)} tokens`;
}

function isVisible(element) {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
}

function formatNumber(value, digits) {
  return Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: digits
  });
}

function formatWater(value) {
  if (value >= 1000) {
    return `${formatNumber(value / 1000, 2)} L`;
  }

  return `${formatNumber(value, 1)} mL`;
}

function formatCarbon(value) {
  if (value >= 1000) {
    return `${formatNumber(value / 1000, 2)} kg CO2e`;
  }

  return `${formatNumber(value, 2)} g CO2e`;
}
