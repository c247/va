# PromptPrint

PromptPrint is a local Chrome extension MVP for estimating the water, carbon, and tree-time impact of LLM chat interactions from browser UI activity.

It does not inspect provider APIs and cannot know the real model, datacenter, utilization, or grid mix behind a response. Instead, it watches visible chat interactions, estimates input and output tokens, and applies editable local assumptions for energy, CO2e, and water.

## What it tracks

- Prompt submits on supported LLM chat sites.
- Approximate input tokens from the text you submit.
- Approximate output tokens from assistant message growth or page text changes.
- Estimated water in mL.
- Estimated CO2e in grams.
- Estimated tree-time based on an editable tree absorption assumption.
- Estimated energy in Wh.

Prompt content is not stored. The extension stores counts, estimates, provider name, host, timestamps, and confidence labels in `chrome.storage.local`.

## Supported sites

- ChatGPT: `chatgpt.com`, `chat.openai.com`
- Claude: `claude.ai`
- Gemini: `gemini.google.com`
- Microsoft Copilot: `copilot.microsoft.com`
- Perplexity: `perplexity.ai`
- Poe: `poe.com`

## Load it in Chrome

1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Click Load unpacked.
4. Select this folder: `/Users/vijay/Documents/New project`.
5. Open one of the supported LLM sites and send a prompt.
6. Click the extension icon to view totals and tune assumptions.

## Estimation model

The default assumptions are intentionally editable:

- Input energy: `0.2 Wh / 1k tokens`
- Output energy: `0.6 Wh / 1k tokens`
- Grid carbon intensity: `0.386 kg CO2e / kWh`
- Water: `1.2 mL / Wh`
- Tree absorption: `21 kg CO2e / tree-year`

These defaults are placeholders for product exploration, not scientific claims. For a stronger version, calibrate them against published inference-energy studies, regional grid data, and provider-specific disclosures.

## Limitations

- Browser UI text is a proxy, not ground truth.
- Output detection can be low-confidence when a site changes its DOM.
- It does not know which model was used unless the page exposes that in a stable way.
- It does not include training emissions, device energy, network energy, or amortized hardware manufacturing.

## Next useful upgrades

- Add per-model presets and let users pick a model family before each estimate.
- Add source-backed assumption profiles with citations.
- Add export to CSV.
- Add a daily budget or reminder.
- Add Firefox support.
