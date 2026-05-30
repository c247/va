let currentState = null;
let range = "all";

const PRESETS = {
  balanced: {
    inputWhPer1kTokens: 0.2,
    outputWhPer1kTokens: 0.6,
    gridKgCo2ePerKwh: 0.386,
    waterMlPerWh: 1.2,
    treeKgCo2ePerYear: 21
  },
  light: {
    inputWhPer1kTokens: 0.08,
    outputWhPer1kTokens: 0.25,
    gridKgCo2ePerKwh: 0.25,
    waterMlPerWh: 0.7,
    treeKgCo2ePerYear: 21
  },
  heavy: {
    inputWhPer1kTokens: 0.5,
    outputWhPer1kTokens: 1.5,
    gridKgCo2ePerKwh: 0.55,
    waterMlPerWh: 2.5,
    treeKgCo2ePerYear: 21
  }
};

const elements = {
  energy: document.querySelector("#energy"),
  co2e: document.querySelector("#co2e"),
  water: document.querySelector("#water"),
  waterHint: document.querySelector("#waterHint"),
  trees: document.querySelector("#trees"),
  requestCount: document.querySelector("#requestCount"),
  records: document.querySelector("#records"),
  showAll: document.querySelector("#showAll"),
  showToday: document.querySelector("#showToday"),
  form: document.querySelector("#assumptionsForm"),
  inputWh: document.querySelector("#inputWh"),
  outputWh: document.querySelector("#outputWh"),
  gridCarbon: document.querySelector("#gridCarbon"),
  waterFactor: document.querySelector("#waterFactor"),
  treeFactor: document.querySelector("#treeFactor"),
  presets: Array.from(document.querySelectorAll(".preset")),
  resetData: document.querySelector("#resetData")
};

document.addEventListener("DOMContentLoaded", init);
elements.showAll.addEventListener("click", () => setRange("all"));
elements.showToday.addEventListener("click", () => setRange("today"));
elements.form.addEventListener("submit", saveAssumptions);
elements.presets.forEach((button) => {
  button.addEventListener("click", () => applyPreset(button.dataset.preset));
});
elements.resetData.addEventListener("click", resetData);

async function init() {
  const response = await sendMessage({ type: "get-state" });
  if (!response.ok) {
    renderError(response.error);
    return;
  }

  currentState = response.state;
  populateAssumptions(currentState.assumptions);
  render();
}

function setRange(nextRange) {
  range = nextRange;
  elements.showAll.classList.toggle("active", range === "all");
  elements.showToday.classList.toggle("active", range === "today");
  render();
}

async function saveAssumptions(event) {
  event.preventDefault();
  const payload = {
    inputWhPer1kTokens: elements.inputWh.value,
    outputWhPer1kTokens: elements.outputWh.value,
    gridKgCo2ePerKwh: elements.gridCarbon.value,
    waterMlPerWh: elements.waterFactor.value,
    treeKgCo2ePerYear: elements.treeFactor.value
  };
  const response = await sendMessage({ type: "save-assumptions", payload });
  if (response.ok) {
    currentState = response.state;
    populateAssumptions(currentState.assumptions);
    render();
  }
}

async function resetData() {
  const confirmed = confirm("Reset all locally stored LLM footprint data?");
  if (!confirmed) {
    return;
  }

  const response = await sendMessage({ type: "reset-data" });
  if (response.ok) {
    currentState = response.state;
    render();
  }
}

function render() {
  if (!currentState) {
    return;
  }

  const records = filteredRecords(currentState.records);
  const totals = records.reduce(addRecord, emptyTotals());

  elements.energy.textContent = formatEnergy(totals.energyWh);
  elements.co2e.textContent = formatCarbon(totals.co2eGrams);
  elements.water.textContent = formatWater(totals.waterMl);
  elements.trees.textContent = formatTreeTime(totals.treeDays);
  elements.waterHint.textContent = `${formatInteger(totals.totalTokens)} tokens measured`;
  elements.requestCount.textContent = `${totals.requests} ${totals.requests === 1 ? "request" : "requests"}`;

  renderRecords(records);
}

function renderRecords(records) {
  elements.records.replaceChildren();

  if (!records.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No interactions recorded yet.";
    elements.records.append(empty);
    return;
  }

  records.slice(0, 8).forEach((record) => {
    const item = document.createElement("li");
    item.className = "record";

    const top = document.createElement("div");
    top.className = "record-top";
    top.append(textElement("strong", record.provider || "LLM"));
    top.append(textElement("span", timeAgo(record.createdAt)));

    const meta = document.createElement("div");
    meta.className = "record-meta";
    meta.textContent = `${formatWater(record.waterMl)} | ${formatCarbon(record.co2eGrams)} | ${formatInteger(record.totalTokens)} tokens`;

    item.append(top, meta);
    elements.records.append(item);
  });
}

function populateAssumptions(assumptions) {
  elements.inputWh.value = assumptions.inputWhPer1kTokens;
  elements.outputWh.value = assumptions.outputWhPer1kTokens;
  elements.gridCarbon.value = assumptions.gridKgCo2ePerKwh;
  elements.waterFactor.value = assumptions.waterMlPerWh;
  elements.treeFactor.value = assumptions.treeKgCo2ePerYear;
  updatePresetState(assumptions);
}

function applyPreset(name) {
  const preset = PRESETS[name];
  if (!preset) {
    return;
  }

  populateAssumptions(preset);
}

function filteredRecords(records) {
  if (range === "all") {
    return records;
  }

  const today = new Date().toDateString();
  return records.filter((record) => new Date(record.createdAt).toDateString() === today);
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

function addRecord(totals, record) {
  totals.requests += 1;
  totals.inputTokens += record.inputTokens;
  totals.outputTokens += record.outputTokens;
  totals.totalTokens += record.totalTokens;
  totals.energyWh += record.energyWh;
  totals.co2eGrams += record.co2eGrams;
  totals.waterMl += record.waterMl;
  totals.treeDays += record.treeDays || estimateTreeDays(record.co2eGrams);
  return totals;
}

function updatePresetState(assumptions) {
  const activePreset = Object.entries(PRESETS).find(([, preset]) => {
    return Object.entries(preset).every(([key, value]) => almostEqual(Number(assumptions[key]), value));
  })?.[0];

  elements.presets.forEach((button) => {
    button.classList.toggle("active", button.dataset.preset === activePreset);
  });
}

function textElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function renderError(error) {
  elements.records.replaceChildren();
  const item = document.createElement("li");
  item.className = "empty";
  item.textContent = error || "Unable to load extension state.";
  elements.records.append(item);
}

function sendMessage(message) {
  return chrome.runtime.sendMessage(message);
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
    return `${formatNumber(value / 1000, 2)} kg`;
  }

  return `${formatNumber(value, 2)} g`;
}

function formatEnergy(value) {
  if (value >= 1000) {
    return `${formatNumber(value / 1000, 2)} kWh`;
  }

  return `${formatNumber(value, 3)} Wh`;
}

function formatTreeTime(value) {
  if (value >= 365) {
    return `${formatNumber(value / 365, 2)} years`;
  }

  if (value >= 1) {
    return `${formatNumber(value, 1)} days`;
  }

  return `${formatNumber(value * 24, 1)} hours`;
}

function formatInteger(value) {
  return Math.round(Number(value || 0)).toLocaleString();
}

function estimateTreeDays(co2eGrams) {
  const treeKgCo2ePerYear = Number(currentState?.assumptions?.treeKgCo2ePerYear || 21);
  return treeKgCo2ePerYear > 0 ? (co2eGrams / (treeKgCo2ePerYear * 1000)) * 365 : 0;
}

function almostEqual(left, right) {
  return Math.abs(left - right) < 0.00001;
}

function timeAgo(isoDate) {
  const date = new Date(isoDate);
  const seconds = Math.max(1, Math.round((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) {
    return `${seconds}s ago`;
  }

  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  return date.toLocaleDateString();
}
