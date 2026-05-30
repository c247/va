const STORAGE_KEY = "llmFootprintLensState";
const MAX_RECORDS = 250;

const DEFAULT_ASSUMPTIONS = {
  inputWhPer1kTokens: 0.2,
  outputWhPer1kTokens: 0.6,
  gridKgCo2ePerKwh: 0.386,
  waterMlPerWh: 1.2,
  treeKgCo2ePerYear: 21
};

const DEFAULT_STATE = {
  version: 1,
  assumptions: DEFAULT_ASSUMPTIONS,
  totals: {
    requests: 0,
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    energyWh: 0,
    co2eGrams: 0,
    waterMl: 0,
    treeDays: 0
  },
  records: []
};

chrome.runtime.onInstalled.addListener(() => {
  ensureState();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender)
    .then(sendResponse)
    .catch((error) => {
      console.error("PromptPrint error", error);
      sendResponse({ ok: false, error: error.message });
    });

  return true;
});

async function handleMessage(message, sender) {
  if (!message || typeof message.type !== "string") {
    return { ok: false, error: "Unknown message" };
  }

  if (message.type === "get-state") {
    return { ok: true, state: await getState() };
  }

  if (message.type === "record-interaction") {
    const state = await getState();
    const record = buildRecord(message.payload, state.assumptions, sender);
    state.records = [record, ...state.records].slice(0, MAX_RECORDS);
    state.totals = addToTotals(state.totals, record);
    await setState(state);
    return { ok: true, record, state };
  }

  if (message.type === "save-assumptions") {
    const state = await getState();
    state.assumptions = sanitizeAssumptions(message.payload);
    state.records = state.records.map((record) => recalculateRecord(record, state.assumptions));
    state.totals = state.records.reduce(addToTotals, emptyTotals());
    await setState(state);
    return { ok: true, state };
  }

  if (message.type === "reset-data") {
    const state = await getState();
    state.records = [];
    state.totals = emptyTotals();
    await setState(state);
    return { ok: true, state };
  }

  return { ok: false, error: `Unsupported message type: ${message.type}` };
}

async function ensureState() {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  if (!stored[STORAGE_KEY]) {
    await setState(DEFAULT_STATE);
  }
}

async function getState() {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  return mergeState(stored[STORAGE_KEY]);
}

async function setState(state) {
  await chrome.storage.local.set({ [STORAGE_KEY]: state });
}

function mergeState(state) {
  if (!state) {
    return structuredClone(DEFAULT_STATE);
  }

  return {
    ...structuredClone(DEFAULT_STATE),
    ...state,
    assumptions: {
      ...DEFAULT_ASSUMPTIONS,
      ...(state.assumptions || {})
    },
    totals: {
      ...emptyTotals(),
      ...(state.totals || {})
    },
    records: Array.isArray(state.records) ? state.records : []
  };
}

function emptyTotals() {
  return {
    requests: 0,
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    energyWh: 0,
    co2eGrams: 0,
    waterMl: 0,
    treeDays: 0
  };
}

function buildRecord(payload = {}, assumptions, sender) {
  const inputTokens = cleanNumber(payload.inputTokens);
  const outputTokens = cleanNumber(payload.outputTokens);
  const totalTokens = inputTokens + outputTokens;
  const estimates = estimateImpact(inputTokens, outputTokens, assumptions);

  return {
    id: payload.id || crypto.randomUUID(),
    createdAt: payload.createdAt || new Date().toISOString(),
    provider: payload.provider || "Unknown",
    host: payload.host || safeHost(sender),
    origin: payload.origin || safeOrigin(sender),
    source: payload.source || "ui",
    method: payload.method || "dom-delta",
    confidence: payload.confidence || "low",
    durationMs: cleanNumber(payload.durationMs),
    inputTokens,
    outputTokens,
    totalTokens,
    ...estimates
  };
}

function recalculateRecord(record, assumptions) {
  return {
    ...record,
    ...estimateImpact(record.inputTokens, record.outputTokens, assumptions)
  };
}

function estimateImpact(inputTokens, outputTokens, assumptions) {
  const inputEnergyWh = (inputTokens / 1000) * assumptions.inputWhPer1kTokens;
  const outputEnergyWh = (outputTokens / 1000) * assumptions.outputWhPer1kTokens;
  const energyWh = inputEnergyWh + outputEnergyWh;
  const co2eGrams = (energyWh / 1000) * assumptions.gridKgCo2ePerKwh * 1000;
  const waterMl = energyWh * assumptions.waterMlPerWh;
  const treeDays = assumptions.treeKgCo2ePerYear > 0
    ? (co2eGrams / (assumptions.treeKgCo2ePerYear * 1000)) * 365
    : 0;

  return {
    energyWh,
    co2eGrams,
    waterMl,
    treeDays
  };
}

function addToTotals(totals, record) {
  return {
    requests: totals.requests + 1,
    inputTokens: totals.inputTokens + record.inputTokens,
    outputTokens: totals.outputTokens + record.outputTokens,
    totalTokens: totals.totalTokens + record.totalTokens,
    energyWh: totals.energyWh + record.energyWh,
    co2eGrams: totals.co2eGrams + record.co2eGrams,
    waterMl: totals.waterMl + record.waterMl,
    treeDays: totals.treeDays + (record.treeDays || 0)
  };
}

function sanitizeAssumptions(payload = {}) {
  return {
    inputWhPer1kTokens: cleanPositive(payload.inputWhPer1kTokens, DEFAULT_ASSUMPTIONS.inputWhPer1kTokens),
    outputWhPer1kTokens: cleanPositive(payload.outputWhPer1kTokens, DEFAULT_ASSUMPTIONS.outputWhPer1kTokens),
    gridKgCo2ePerKwh: cleanPositive(payload.gridKgCo2ePerKwh, DEFAULT_ASSUMPTIONS.gridKgCo2ePerKwh),
    waterMlPerWh: cleanPositive(payload.waterMlPerWh, DEFAULT_ASSUMPTIONS.waterMlPerWh),
    treeKgCo2ePerYear: cleanPositive(payload.treeKgCo2ePerYear, DEFAULT_ASSUMPTIONS.treeKgCo2ePerYear)
  };
}

function cleanNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function cleanPositive(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

function safeHost(sender) {
  try {
    return new URL(sender?.tab?.url || "").host;
  } catch {
    return "";
  }
}

function safeOrigin(sender) {
  try {
    return new URL(sender?.tab?.url || "").origin;
  } catch {
    return "";
  }
}
