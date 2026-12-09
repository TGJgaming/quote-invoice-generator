(function (root) {
  "use strict";

  var KEYS = {
    DRAFT: "qig_v1_draft",
    CLIENTS: "qig_v1_clients",
    HISTORY: "qig_v1_history",
    COUNTERS: "qig_v1_counters"
  };

  function readJSON(key, fallback) {
    try {
      var raw = root.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      root.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function loadDraft() {
    return readJSON(KEYS.DRAFT, null);
  }

  function saveDraft(doc) {
    return writeJSON(KEYS.DRAFT, doc);
  }

  function getClients() {
    var list = readJSON(KEYS.CLIENTS, []);
    return Array.isArray(list) ? list : [];
  }

  function saveClient(client) {
    var list = getClients();
    var entry = {
      id: client.id || "cli_" + Date.now(),
      name: String(client.name || "").trim(),
      company: String(client.company || "").trim(),
      email: String(client.email || "").trim(),
      address: String(client.address || "").trim(),
      currency: client.currency || "USD"
    };
    var idx = list.findIndex(function (c) {
      return c.id === entry.id || (entry.company && c.company.toLowerCase() === entry.company.toLowerCase() && c.name.toLowerCase() === entry.name.toLowerCase());
    });
    if (idx >= 0) {
      entry.id = list[idx].id;
      list[idx] = entry;
    } else {
      list.unshift(entry);
    }
    writeJSON(KEYS.CLIENTS, list);
    return entry;
  }

  function deleteClient(id) {
    var list = getClients().filter(function (c) {
      return c.id !== id;
    });
    writeJSON(KEYS.CLIENTS, list);
    return list;
  }

  function getHistory() {
    var list = readJSON(KEYS.HISTORY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveToHistory(doc) {
    var list = getHistory();
    var clone = JSON.parse(JSON.stringify(doc));
    if (!clone.id) {
      clone.id = "doc_" + Date.now();
    }
    var record = {
      id: clone.id,
      savedAt: new Date().toISOString(),
      doc: clone
    };
    var idx = list.findIndex(function (item) {
      return item.id === record.id;
    });
    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.unshift(record);
    }
    if (list.length > 50) {
      list = list.slice(0, 50);
    }
    writeJSON(KEYS.HISTORY, list);
    return record;
  }

  function deleteFromHistory(id) {
    var list = getHistory().filter(function (item) {
      return item.id !== id;
    });
    writeJSON(KEYS.HISTORY, list);
    return list;
  }

  function nextRef(mode) {
    var counters = readJSON(KEYS.COUNTERS, { quote: 1, invoice: 1 });
    var key = mode === "invoice" ? "invoice" : "quote";
    var seq = Number(counters[key]) || 1;
    counters[key] = seq + 1;
    writeJSON(KEYS.COUNTERS, counters);
    var year = new Date().getFullYear();
    var prefix = key === "invoice" ? "INV" : "QUO";
    return prefix + "-" + year + "-" + String(seq).padStart(3, "0");
  }

  function swapRefPrefix(ref, targetMode) {
    var clean = String(ref || "").trim();
    var targetPrefix = targetMode === "invoice" ? "INV" : "QUO";
    if (/^(QUO|INV)-/i.test(clean)) {
      return clean.replace(/^(QUO|INV)-/i, targetPrefix + "-");
    }
    return clean ? targetPrefix + "-" + clean : nextRef(targetMode);
  }

  root.QIGStorage = {
    loadDraft: loadDraft,
    saveDraft: saveDraft,
    getClients: getClients,
    saveClient: saveClient,
    deleteClient: deleteClient,
    getHistory: getHistory,
    saveToHistory: saveToHistory,
    deleteFromHistory: deleteFromHistory,
    nextRef: nextRef,
    swapRefPrefix: swapRefPrefix
  };
})(window);
