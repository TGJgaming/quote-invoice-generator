# Quote & PDF Invoice Generator

A zero-dependency, offline-ready **Quote & PDF Invoice Generator** built with vanilla **HTML, CSS, and JavaScript**. Designed as a flagship Technical Virtual Assistant portfolio utility and paired with the **HavenStay Suites** booking & operations portal.

---

## Why This Exists in a Technical VA Portfolio

- **Solves Daily Admin Friction:** Replaces slow Word/Google Doc duplication and broken spreadsheet tax/deposit formulas with a live split-view workspace.
- **10-Second Evaluator Experience:** Opens pre-loaded with a realistic **Overseas Founder / Technical VA Retainer (`USD`)** quote so prospective clients can edit line items, switch currencies (`USD`, `AUD`, `PHP`), toggle **Quote → Invoice**, and export a crisp A4 PDF immediately.
- **Hospitality & Ops Showcase (`HavenStay Group Stay`):** Includes a 1-click **HavenStay Suites (`PHP`)** preset demonstrating multi-night rates, extra guest fees, pool add-ons, and reservation deposit deduction (**Balance Due**).
- **Zero-Backend Persistence:** Uses `localStorage` for draft auto-saving, reusable client presets, and a saved document history drawer.
- **Crisp Vector PDF Export:** Uses native `window.print()` with a dedicated `@media print` A4 stylesheet (`break-inside: avoid`, `table-header-group`, auto-formatted PDF filename).

---

## Run Locally or Deploy Free (`₱0 / $0`)

Open `index.html` directly in any browser, or serve locally:

```bash
cd quote-invoice-generator
python -m http.server 8085
```

Then visit `http://localhost:8085`.

Deploy in under 1 minute to **Vercel**, **Netlify**, or **GitHub Pages** as a static folder — no build step or environment variables required.

---

## 60-Second Loom Walkthrough Script

1. **0:00–0:15 — The Problem:** *"Small agencies, clinics, and property hosts lose hours every week duplicating old Word/Google Doc invoice templates and fixing broken tax or deposit formulas."*
2. **0:15–0:45 — Live Demo:**
   - Show the pre-loaded **VA Retainer (`USD`)** quote on the split-screen preview.
   - Edit a line item rate and switch currency to **`AUD`** to show instant `tabular-nums` recalculation.
   - Click **Quote → Invoice** (reference automatically switches `QUO-2026-001` → `INV-2026-001`).
   - Click the **HavenStay Group Stay (`PHP`)** preset to show deposit deduction (`₱11,000.00 - ₱2,000.00 = ₱9,000.00 Balance Due`).
   - Click **Export PDF** to show the clean, auto-named A4 vector PDF.
3. **0:45–1:00 — The VA Pitch:** *"This runs at \$0 hosting cost, saves repeat clients in the browser, and can be branded to your business—or connected to Google Sheets, Airtable, or a full booking portal like HavenStay Suites."*
