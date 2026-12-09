(function (root) {
  "use strict";

  var Calc = root.QIGCalc;
  var Storage = root.QIGStorage;
  var Presets = root.QIGPresets;

  var state = null;
  var saveTimer = null;

  var els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    var box = els.toastContainer;
    if (!box) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    box.appendChild(el);
    setTimeout(function () {
      el.remove();
    }, 2600);
  }

  function scheduleSave() {
    if (els.saveIndicator) {
      els.saveIndicator.textContent = "Saving...";
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      Storage.saveDraft(state);
      if (els.saveIndicator) {
        els.saveIndicator.textContent = "Saved locally";
      }
    }, 220);
  }

  function updateLogoUI() {
    var hasLogo = Boolean(state.sender && state.sender.logoDataUrl);
    if (els.btnRemoveLogo) {
      els.btnRemoveLogo.hidden = !hasLogo;
    }
    if (els.logoStatus) {
      els.logoStatus.textContent = hasLogo
        ? "Custom logo active"
        : "No logo uploaded — using monogram";
    }
  }

  function populateFormFromState() {
    els.modeQuote.classList.toggle("is-active", state.mode === "quote");
    els.modeInvoice.classList.toggle("is-active", state.mode === "invoice");
    els.dueDateLabel.textContent = state.mode === "invoice" ? "Due Date" : "Valid Until";

    els.inputRef.value = state.refNumber || "";
    els.inputStatus.value = state.status || "Draft";
    els.inputCurrency.value = state.currency || "USD";
    els.inputIssueDate.value = state.issueDate || "";
    els.inputDueDate.value = state.dueDate || "";

    els.senderMonogram.value = (state.sender && state.sender.monogram) || "";
    els.senderName.value = (state.sender && state.sender.name) || "";
    els.senderRole.value = (state.sender && state.sender.role) || "";
    els.senderEmail.value = (state.sender && state.sender.email) || "";
    els.senderLocation.value = (state.sender && state.sender.location) || "";
    updateLogoUI();

    els.clientName.value = (state.client && state.client.name) || "";
    els.clientCompany.value = (state.client && state.client.company) || "";
    els.clientEmail.value = (state.client && state.client.email) || "";
    els.clientAddress.value = (state.client && state.client.address) || "";

    els.inputDiscount.value = state.discountPercent != null ? state.discountPercent : 0;
    els.inputTaxLabel.value = state.taxLabel || "Tax";
    els.inputTax.value = state.taxPercent != null ? state.taxPercent : 0;
    els.inputDeposit.value = state.depositPaid != null ? state.depositPaid : 0;

    els.inputPayment.value = state.paymentInstructions || "";
    els.inputNotes.value = state.notes || "";
    els.inputSignature.value = state.signatureLine || "";

    renderLineItemsEditor();
    renderPreview();
  }

  function renderLineItemsEditor() {
    var totals = Calc.calculateTotals(state);
    var items = state.items || [];
    var html = items
      .map(function (item, idx) {
        var lineTotal = Calc.formatMoney(totals.lineTotals[idx] || 0, state.currency);
        return (
          '<div class="item-row" data-idx="' + idx + '">' +
            '<div class="item-row-top">' +
              '<input type="text" data-field="description" placeholder="Service or item description" value="' + escapeHtml(item.description) + '" />' +
            '</div>' +
            '<div class="item-row-bottom">' +
              '<div class="item-mini-field">' +
                '<label>Qty / Hrs</label>' +
                '<input type="number" data-field="qty" min="0" step="0.5" value="' + escapeHtml(item.qty) + '" />' +
              '</div>' +
              '<div class="item-mini-field">' +
                '<label>Rate (' + escapeHtml(state.currency) + ')</label>' +
                '<input type="number" data-field="rate" min="0" step="0.01" value="' + escapeHtml(item.rate) + '" />' +
              '</div>' +
              '<div class="item-total-pill" data-role="row-total">' + escapeHtml(lineTotal) + '</div>' +
              '<div class="item-actions">' +
                '<button type="button" class="icon-btn" data-action="up" title="Move up" ' + (idx === 0 ? "disabled" : "") + '>↑</button>' +
                '<button type="button" class="icon-btn" data-action="down" title="Move down" ' + (idx === items.length - 1 ? "disabled" : "") + '>↓</button>' +
                '<button type="button" class="icon-btn danger" data-action="remove" title="Remove item">✕</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      })
      .join("");

    els.lineItemsEditor.innerHTML = html;
  }

  function renderPreview() {
    var totals = Calc.calculateTotals(state);
    var cur = state.currency || "USD";
    var isInvoice = state.mode === "invoice";
    var heading = isInvoice ? "INVOICE" : "QUOTE";
    var dueLabel = isInvoice ? "Due Date" : "Valid Until";
    var monogram = (state.sender && state.sender.monogram) || (state.sender && state.sender.name ? state.sender.name.slice(0, 2).toUpperCase() : "JO");
    var hasLogo = Boolean(state.sender && state.sender.logoDataUrl);
    var brandVisual = hasLogo
      ? '<img class="doc-logo-img" src="' + escapeHtml(state.sender.logoDataUrl) + '" alt="Business logo" />'
      : '<div class="doc-monogram">' + escapeHtml(monogram) + "</div>";

    var rowsHtml = (state.items || [])
      .map(function (item, idx) {
        var qty = Calc.toNum(item.qty);
        var rate = Calc.formatMoney(item.rate, cur);
        var total = Calc.formatMoney(totals.lineTotals[idx] || 0, cur);
        return (
          "<tr>" +
            '<td class="desc">' + escapeHtml(item.description || "Untitled item") + "</td>" +
            '<td class="num">' + escapeHtml(qty) + "</td>" +
            '<td class="num">' + escapeHtml(rate) + "</td>" +
            '<td class="num line-total">' + escapeHtml(total) + "</td>" +
          "</tr>"
        );
      })
      .join("");

    var discountRow =
      totals.discountAmount > 0
        ? '<div class="total-line"><span>Discount (' + escapeHtml(totals.discountPercent) + '%)</span><span>−' + escapeHtml(Calc.formatMoney(totals.discountAmount, cur)) + "</span></div>"
        : "";

    var taxLabel = state.taxLabel && state.taxLabel.trim() ? state.taxLabel.trim() : "Tax";
    var taxRow =
      totals.taxPercent > 0 || totals.taxAmount > 0
        ? '<div class="total-line"><span>' + escapeHtml(taxLabel) + " (" + escapeHtml(totals.taxPercent) + '%)</span><span>' + escapeHtml(Calc.formatMoney(totals.taxAmount, cur)) + "</span></div>"
        : "";

    var depositRow =
      totals.depositPaid > 0
        ? '<div class="total-line"><span>Deposit / Paid</span><span>−' + escapeHtml(Calc.formatMoney(totals.depositPaid, cur)) + "</span></div>" +
          '<div class="total-line is-balance"><span>Balance Due</span><span>' + escapeHtml(Calc.formatMoney(totals.balanceDue, cur)) + "</span></div>"
        : '<div class="total-line is-balance"><span>' + (isInvoice ? "Amount Due" : "Quoted Total") + "</span><span>" + escapeHtml(Calc.formatMoney(totals.grandTotal, cur)) + "</span></div>";

    var clientCompany = state.client && state.client.company ? '<div class="doc-client-company">' + escapeHtml(state.client.company) + "</div>" : "";
    var clientDetails = [state.client && state.client.email, state.client && state.client.address].filter(Boolean).join("\n");
    var signatureHtml =
      state.signatureLine && state.signatureLine.trim()
        ? '<div class="doc-signature-block">' + escapeHtml(state.signatureLine.trim()) + "</div>"
        : "";

    els.paperSheet.innerHTML =
      '<div class="doc-body">' +
        '<header class="doc-header">' +
          '<div class="doc-sender">' +
            brandVisual +
            "<div>" +
              '<h2 class="doc-sender-name">' + escapeHtml((state.sender && state.sender.name) || "Your Name") + "</h2>" +
              '<div class="doc-sender-role">' + escapeHtml((state.sender && state.sender.role) || "") + "</div>" +
              '<div class="doc-sender-meta">' +
                escapeHtml((state.sender && state.sender.email) || "") +
                (state.sender && state.sender.email && state.sender.location ? " • " : "") +
                escapeHtml((state.sender && state.sender.location) || "") +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="doc-title-block">' +
            '<h1 class="doc-type-heading">' + heading + "</h1>" +
            '<div class="doc-ref">' + escapeHtml(state.refNumber || "—") + "</div>" +
            '<span class="doc-status-badge" data-status="' + escapeHtml(state.status || "Draft") + '">' + escapeHtml(state.status || "Draft") + "</span>" +
          "</div>" +
        "</header>" +
        '<section class="doc-meta-grid">' +
          "<div>" +
            '<div class="doc-section-label">Bill To</div>' +
            '<p class="doc-client-name">' + escapeHtml((state.client && state.client.name) || "Client Name") + "</p>" +
            clientCompany +
            (clientDetails ? '<div class="doc-client-detail">' + escapeHtml(clientDetails) + "</div>" : "") +
          "</div>" +
          '<div class="doc-dates-box">' +
            '<div class="doc-date-row"><span>Issue Date</span><span>' + escapeHtml(state.issueDate || "—") + "</span></div>" +
            '<div class="doc-date-row"><span>' + dueLabel + "</span><span>" + escapeHtml(state.dueDate || "—") + "</span></div>" +
            '<div class="doc-date-row"><span>Currency</span><span>' + escapeHtml(cur) + "</span></div>" +
          "</div>" +
        "</section>" +
        '<table class="doc-table">' +
          "<thead>" +
            "<tr>" +
              '<th style="width:52%">Description</th>' +
              '<th class="num" style="width:12%">Qty</th>' +
              '<th class="num" style="width:18%">Rate</th>' +
              '<th class="num" style="width:18%">Amount</th>' +
            "</tr>" +
          "</thead>" +
          "<tbody>" + rowsHtml + "</tbody>" +
        "</table>" +
        '<div class="doc-summary-row">' +
          '<div class="doc-totals">' +
            '<div class="total-line"><span>Subtotal</span><span>' + escapeHtml(Calc.formatMoney(totals.subtotal, cur)) + "</span></div>" +
            discountRow +
            taxRow +
            '<div class="total-line is-grand"><span>Total (' + escapeHtml(cur) + ")</span><span>" + escapeHtml(Calc.formatMoney(totals.grandTotal, cur)) + "</span></div>" +
            depositRow +
          "</div>" +
        "</div>" +
      "</div>" +
      '<footer class="doc-footer">' +
        "<div>" +
          '<div class="doc-section-label">Payment Instructions</div>' +
          '<div class="doc-footer-text">' + escapeHtml(state.paymentInstructions || "—") + "</div>" +
        "</div>" +
        "<div>" +
          '<div class="doc-section-label">Notes &amp; Terms</div>' +
          '<div class="doc-footer-text">' + escapeHtml(state.notes || "—") + "</div>" +
          signatureHtml +
        "</div>" +
      "</footer>";
  }

  function renderClientDropdown() {
    var clients = Storage.getClients();
    var options = ['<option value="">Load saved client...</option>'].concat(
      clients.map(function (c) {
        var label = [c.name, c.company].filter(Boolean).join(" — ") || c.email || "Saved Client";
        return '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(label) + "</option>";
      })
    );
    els.clientPresetSelect.innerHTML = options.join("");
  }

  function renderHistoryList() {
    var list = Storage.getHistory();
    els.historyCount.textContent = String(list.length);
    if (!list.length) {
      els.historyList.innerHTML = '<div class="empty-state">No saved snapshots yet.<br/>Click <strong>Save Snapshot</strong> in the top bar to store a Quote or Invoice.</div>';
      return;
    }

    els.historyList.innerHTML = list
      .map(function (rec) {
        var d = rec.doc;
        var totals = Calc.calculateTotals(d);
        var cur = d.currency || "USD";
        var clientLabel = (d.client && (d.client.company || d.client.name)) || "Unnamed Client";
        var convertBtn =
          d.mode === "quote"
            ? '<button type="button" class="btn btn-sm btn-primary" data-hist-action="convert" data-id="' + escapeHtml(rec.id) + '">Convert to Invoice</button>'
            : "";
        return (
          '<div class="history-item">' +
            '<div class="history-item-top">' +
              '<span class="history-item-title">' + escapeHtml(d.refNumber || "Document") + " • " + escapeHtml(d.mode === "invoice" ? "Invoice" : "Quote") + "</span>" +
              '<span class="history-item-amount">' + escapeHtml(Calc.formatMoney(totals.grandTotal, cur)) + "</span>" +
            "</div>" +
            '<div class="history-item-meta">' + escapeHtml(clientLabel) + " • " + escapeHtml(d.issueDate || "") + " (" + escapeHtml(d.status || "Draft") + ")</div>" +
            '<div class="history-item-actions">' +
              '<button type="button" class="btn btn-sm btn-secondary" data-hist-action="load" data-id="' + escapeHtml(rec.id) + '">Load</button>' +
              convertBtn +
              '<button type="button" class="btn btn-sm btn-secondary" data-hist-action="duplicate" data-id="' + escapeHtml(rec.id) + '">Duplicate</button>' +
              '<button type="button" class="btn btn-sm btn-ghost-danger" data-hist-action="delete" data-id="' + escapeHtml(rec.id) + '">Delete</button>' +
            "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  function convertMode(targetMode) {
    if (state.mode === targetMode) return;
    state.mode = targetMode;
    state.refNumber = Storage.swapRefPrefix(state.refNumber, targetMode);
    if (targetMode === "invoice" && state.status === "Draft") {
      state.status = "Sent";
    }
    populateFormFromState();
    scheduleSave();
    showToast("Switched to " + (targetMode === "invoice" ? "Invoice" : "Quote") + " (" + state.refNumber + ")");
  }

  function syncScalarField(target) {
    var id = target.id;
    var val = target.value;
    switch (id) {
      case "input-ref": state.refNumber = val; break;
      case "input-status": state.status = val; break;
      case "input-currency":
        state.currency = val;
        renderLineItemsEditor();
        break;
      case "input-issue-date": state.issueDate = val; break;
      case "input-due-date": state.dueDate = val; break;
      case "sender-monogram": state.sender.monogram = val.toUpperCase(); break;
      case "sender-name": state.sender.name = val; break;
      case "sender-role": state.sender.role = val; break;
      case "sender-email": state.sender.email = val; break;
      case "sender-location": state.sender.location = val; break;
      case "client-name": state.client.name = val; break;
      case "client-company": state.client.company = val; break;
      case "client-email": state.client.email = val; break;
      case "client-address": state.client.address = val; break;
      case "input-discount": state.discountPercent = Calc.clamp(val, 0, 100); break;
      case "input-tax-label": state.taxLabel = val; break;
      case "input-tax": state.taxPercent = Calc.clamp(val, 0, 100); break;
      case "input-deposit": state.depositPaid = Math.max(0, Calc.toNum(val)); break;
      case "input-payment": state.paymentInstructions = val; break;
      case "input-notes": state.notes = val; break;
      case "input-signature": state.signatureLine = val; break;
      default: return false;
    }
    return true;
  }

  function handleFormInput(e) {
    var target = e.target;
    if (target.id === "input-logo") return;

    var row = target.closest(".item-row");
    if (row) {
      var idx = Number(row.getAttribute("data-idx"));
      var field = target.getAttribute("data-field");
      if (state.items[idx] && field) {
        state.items[idx][field] = field === "description" ? target.value : Calc.toNum(target.value);
        var totals = Calc.calculateTotals(state);
        var pill = row.querySelector('[data-role="row-total"]');
        if (pill) {
          pill.textContent = Calc.formatMoney(totals.lineTotals[idx] || 0, state.currency);
        }
        renderPreview();
        scheduleSave();
      }
      return;
    }

    if (syncScalarField(target)) {
      renderPreview();
      scheduleSave();
    }
  }

  function handleLineItemAction(e) {
    var btn = e.target.closest("button[data-action]");
    if (!btn) return;
    var row = btn.closest(".item-row");
    var idx = Number(row.getAttribute("data-idx"));
    var action = btn.getAttribute("data-action");

    if (action === "up" && idx > 0) {
      var prev = state.items[idx - 1];
      state.items[idx - 1] = state.items[idx];
      state.items[idx] = prev;
    } else if (action === "down" && idx < state.items.length - 1) {
      var next = state.items[idx + 1];
      state.items[idx + 1] = state.items[idx];
      state.items[idx] = next;
    } else if (action === "remove") {
      if (state.items.length <= 1) {
        state.items[0] = { id: "li_" + Date.now(), description: "", qty: 1, rate: 0 };
      } else {
        state.items.splice(idx, 1);
      }
    }

    renderLineItemsEditor();
    renderPreview();
    scheduleSave();
  }

  function exportPDF() {
    var originalTitle = document.title;
    var clientPart = (state.client && (state.client.company || state.client.name)) || "Client";
    var pdfName = Calc.sanitizeFilename((state.refNumber || "Document") + "_" + clientPart);
    document.title = pdfName;

    var restored = false;
    function restoreTitle() {
      if (restored) return;
      restored = true;
      document.title = originalTitle;
    }

    root.addEventListener("afterprint", restoreTitle, { once: true });
    setTimeout(restoreTitle, 1500);
    root.print();
  }

  function loadPreset(key, label) {
    var currentLogo = state.sender && state.sender.logoDataUrl ? state.sender.logoDataUrl : "";
    state = Presets.getPreset(key);
    if (key === "blank" && currentLogo) {
      state.sender.logoDataUrl = currentLogo;
    }
    populateFormFromState();
    scheduleSave();
    showToast("Loaded preset: " + label);
  }

  function bindEvents() {
    els.editorForm.addEventListener("input", handleFormInput);
    els.editorForm.addEventListener("change", handleFormInput);
    els.lineItemsEditor.addEventListener("click", handleLineItemAction);

    els.inputLogo.addEventListener("change", function () {
      var file = els.inputLogo.files && els.inputLogo.files[0];
      if (!file) return;
      if (file.size > 1500000) {
        showToast("Logo must be under 1.5 MB.");
        els.inputLogo.value = "";
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        state.sender.logoDataUrl = String(reader.result || "");
        updateLogoUI();
        renderPreview();
        scheduleSave();
        showToast("Logo applied to header.");
      };
      reader.readAsDataURL(file);
    });

    els.btnRemoveLogo.addEventListener("click", function () {
      state.sender.logoDataUrl = "";
      els.inputLogo.value = "";
      updateLogoUI();
      renderPreview();
      scheduleSave();
      showToast("Removed custom logo.");
    });

    els.btnToggleGuides.addEventListener("click", function () {
      var active = els.paperSheet.classList.toggle("show-guides");
      els.btnToggleGuides.setAttribute("aria-pressed", active ? "true" : "false");
    });

    els.modeQuote.addEventListener("click", function () { convertMode("quote"); });
    els.modeInvoice.addEventListener("click", function () { convertMode("invoice"); });

    els.btnAddItem.addEventListener("click", function () {
      state.items.push({ id: "li_" + Date.now(), description: "", qty: 1, rate: 0 });
      renderLineItemsEditor();
      renderPreview();
      scheduleSave();
    });

    els.btnPresetVa.addEventListener("click", function () { loadPreset("va_retainer", "VA Retainer (USD)"); });
    els.btnPresetHavenstay.addEventListener("click", function () { loadPreset("havenstay_group", "HavenStay Group Stay (PHP)"); });
    els.btnPresetBlank.addEventListener("click", function () { loadPreset("blank", "Blank Sheet"); });

    els.btnSaveClient.addEventListener("click", function () {
      if (!state.client.name && !state.client.company) {
        showToast("Enter a client name or company first.");
        return;
      }
      var saved = Storage.saveClient({
        name: state.client.name,
        company: state.client.company,
        email: state.client.email,
        address: state.client.address,
        currency: state.currency
      });
      renderClientDropdown();
      els.clientPresetSelect.value = saved.id;
      showToast("Saved client preset: " + (saved.company || saved.name));
    });

    els.clientPresetSelect.addEventListener("change", function () {
      var id = els.clientPresetSelect.value;
      if (!id) return;
      var found = Storage.getClients().find(function (c) { return c.id === id; });
      if (!found) return;
      state.client = {
        name: found.name,
        company: found.company,
        email: found.email,
        address: found.address
      };
      if (found.currency) state.currency = found.currency;
      populateFormFromState();
      scheduleSave();
      showToast("Loaded client: " + (found.company || found.name));
    });

    els.btnDeleteClient.addEventListener("click", function () {
      var id = els.clientPresetSelect.value;
      if (!id) {
        showToast("Select a saved client to delete.");
        return;
      }
      Storage.deleteClient(id);
      renderClientDropdown();
      showToast("Deleted saved client.");
    });

    els.btnSaveHistory.addEventListener("click", function () {
      Storage.saveToHistory(state);
      renderHistoryList();
      showToast("Saved snapshot to History.");
    });

    els.btnOpenHistory.addEventListener("click", function () {
      renderHistoryList();
      els.historyDrawer.classList.add("is-open");
      els.historyDrawer.setAttribute("aria-hidden", "false");
    });

    function closeDrawer() {
      els.historyDrawer.classList.remove("is-open");
      els.historyDrawer.setAttribute("aria-hidden", "true");
    }

    els.btnCloseHistory.addEventListener("click", closeDrawer);
    els.historyBackdrop.addEventListener("click", closeDrawer);

    els.historyList.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-hist-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-hist-action");
      var id = btn.getAttribute("data-id");
      var list = Storage.getHistory();
      var rec = list.find(function (r) { return r.id === id; });
      if (!rec) return;

      if (action === "load") {
        state = JSON.parse(JSON.stringify(rec.doc));
        populateFormFromState();
        scheduleSave();
        closeDrawer();
        showToast("Loaded " + state.refNumber);
      } else if (action === "convert") {
        state = JSON.parse(JSON.stringify(rec.doc));
        state.id = "doc_" + Date.now();
        state.mode = "invoice";
        state.refNumber = Storage.swapRefPrefix(state.refNumber, "invoice");
        state.status = "Sent";
        populateFormFromState();
        scheduleSave();
        closeDrawer();
        showToast("Converted to Invoice: " + state.refNumber);
      } else if (action === "duplicate") {
        state = JSON.parse(JSON.stringify(rec.doc));
        state.id = "doc_" + Date.now();
        state.refNumber = Storage.nextRef(state.mode);
        state.status = "Draft";
        populateFormFromState();
        scheduleSave();
        closeDrawer();
        showToast("Duplicated as " + state.refNumber);
      } else if (action === "delete") {
        Storage.deleteFromHistory(id);
        renderHistoryList();
        showToast("Removed from History.");
      }
    });

    els.btnExportPdf.addEventListener("click", exportPDF);

    els.mobileTabEdit.addEventListener("click", function () {
      els.workspace.classList.remove("view-preview");
      els.workspace.classList.add("view-edit");
      els.mobileTabEdit.classList.add("is-active");
      els.mobileTabPreview.classList.remove("is-active");
    });

    els.mobileTabPreview.addEventListener("click", function () {
      els.workspace.classList.remove("view-edit");
      els.workspace.classList.add("view-preview");
      els.mobileTabPreview.classList.add("is-active");
      els.mobileTabEdit.classList.remove("is-active");
    });
  }

  function cacheElements() {
    els = {
      workspace: $("workspace"),
      editorForm: $("editor-form"),
      saveIndicator: $("save-indicator"),
      btnPresetVa: $("btn-preset-va"),
      btnPresetHavenstay: $("btn-preset-havenstay"),
      btnPresetBlank: $("btn-preset-blank"),
      btnToggleGuides: $("btn-toggle-guides"),
      btnSaveHistory: $("btn-save-history"),
      btnOpenHistory: $("btn-open-history"),
      historyCount: $("history-count"),
      btnExportPdf: $("btn-export-pdf"),
      mobileTabEdit: $("mobile-tab-edit"),
      mobileTabPreview: $("mobile-tab-preview"),
      modeQuote: $("mode-quote"),
      modeInvoice: $("mode-invoice"),
      dueDateLabel: $("due-date-label"),
      inputRef: $("input-ref"),
      inputStatus: $("input-status"),
      inputCurrency: $("input-currency"),
      inputIssueDate: $("input-issue-date"),
      inputDueDate: $("input-due-date"),
      inputLogo: $("input-logo"),
      btnRemoveLogo: $("btn-remove-logo"),
      logoStatus: $("logo-status"),
      senderMonogram: $("sender-monogram"),
      senderName: $("sender-name"),
      senderRole: $("sender-role"),
      senderEmail: $("sender-email"),
      senderLocation: $("sender-location"),
      clientPresetSelect: $("client-preset-select"),
      btnSaveClient: $("btn-save-client"),
      btnDeleteClient: $("btn-delete-client"),
      clientName: $("client-name"),
      clientCompany: $("client-company"),
      clientEmail: $("client-email"),
      clientAddress: $("client-address"),
      lineItemsEditor: $("line-items-editor"),
      btnAddItem: $("btn-add-item"),
      inputDiscount: $("input-discount"),
      inputTaxLabel: $("input-tax-label"),
      inputTax: $("input-tax"),
      inputDeposit: $("input-deposit"),
      inputPayment: $("input-payment"),
      inputNotes: $("input-notes"),
      inputSignature: $("input-signature"),
      paperSheet: $("paper-sheet"),
      historyDrawer: $("history-drawer"),
      historyBackdrop: $("history-backdrop"),
      btnCloseHistory: $("btn-close-history"),
      historyList: $("history-list"),
      toastContainer: $("toast-container")
    };
  }

  function init() {
    cacheElements();
    state = Storage.loadDraft() || Presets.getPreset("va_retainer");
    populateFormFromState();
    renderClientDropdown();
    renderHistoryList();
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
