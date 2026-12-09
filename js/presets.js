(function (root) {
  "use strict";

  function todayISO() {
    var d = new Date();
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    return yyyy + "-" + mm + "-" + dd;
  }

  function addDaysISO(baseIso, days) {
    var parts = baseIso.split("-").map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + days);
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    return yyyy + "-" + mm + "-" + dd;
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getPreset(key) {
    var issue = todayISO();

    if (key === "havenstay_group") {
      return clone({
        id: "doc_havenstay_" + Date.now(),
        mode: "invoice",
        refNumber: "INV-2026-014",
        status: "Partial Paid",
        currency: "PHP",
        issueDate: issue,
        dueDate: addDaysISO(issue, 7),
        sender: {
          monogram: "HS",
          logoDataUrl: "",
          name: "HavenStay Suites",
          role: "Short-Term Rental & Boutique Staycation",
          email: "bookings@havenstaysuites.example",
          location: "Metro Residences, Fairview, Quezon City"
        },
        client: {
          name: "Marco Reyes",
          company: "Crestline Digital — Team Offsite",
          email: "marco.reyes@crestline.example",
          address: "Ortigas Center, Pasig City"
        },
        items: [
          {
            id: "li_hs_1",
            description: "Suite A — Weekend 22h Stay (Queen + Pull-Out Bed, PS5, Platinum Karaoke)",
            qty: 2,
            rate: 2000
          },
          {
            id: "li_hs_2",
            description: "Suite B — Weekend 22h Stay (Dual 55\" & 43\" Smart TVs, PS5, Wireless Karaoke)",
            qty: 2,
            rate: 2000
          },
          {
            id: "li_hs_3",
            description: "Extra Guest Fee (2 Additional Pax × 2 Nights)",
            qty: 4,
            rate: 300
          },
          {
            id: "li_hs_4",
            description: "Swimming Pool Access (Weekend Rate — 6 Guests)",
            qty: 6,
            rate: 300
          }
        ],
        discountPercent: 0,
        taxLabel: "VAT",
        taxPercent: 0,
        depositPaid: 2000,
        paymentInstructions:
          "GCash / Maya: HavenStay Suites (details sent via booking confirmation)\nBank Transfer: BPI Savings — HavenStay Operations\nPlease share transfer receipt before check-in.",
        notes:
          "Suite A Check-in: 2:00 PM / Check-out: 12:00 NN • Suite B Check-in: 4:00 PM / Check-out: 2:00 PM.\nLobby guard pass is issued upon verification of companion names.",
        signatureLine: "Issued by HavenStay Suites Operations"
      });
    }

    if (key === "blank") {
      var ref = root.QIGStorage ? root.QIGStorage.nextRef("quote") : "QUO-2026-001";
      return clone({
        id: "doc_blank_" + Date.now(),
        mode: "quote",
        refNumber: ref,
        status: "Draft",
        currency: "USD",
        issueDate: issue,
        dueDate: addDaysISO(issue, 14),
        sender: {
          monogram: "JO",
          logoDataUrl: "",
          name: "James Ong",
          role: "Technical Virtual Assistant",
          email: "james@studio.example",
          location: "Quezon City, Metro Manila"
        },
        client: {
          name: "",
          company: "",
          email: "",
          address: ""
        },
        items: [
          {
            id: "li_" + Date.now(),
            description: "",
            qty: 1,
            rate: 0
          }
        ],
        discountPercent: 0,
        taxLabel: "Tax",
        taxPercent: 0,
        depositPaid: 0,
        paymentInstructions:
          "Wise / Bank Transfer • Account details provided upon approval.",
        notes: "Thank you for your business.",
        signatureLine: "Prepared by James Ong"
      });
    }

    // Default: va_retainer
    return clone({
      id: "doc_va_" + Date.now(),
      mode: "quote",
      refNumber: "QUO-2026-001",
      status: "Sent",
      currency: "USD",
      issueDate: issue,
      dueDate: addDaysISO(issue, 14),
      sender: {
        monogram: "JO",
        logoDataUrl: "",
        name: "James Ong",
        role: "Technical Virtual Assistant & Operations Systems",
        email: "james@studio.example",
        location: "Quezon City, Metro Manila"
      },
      client: {
        name: "Claire Bennett",
        company: "Bennett Advisory",
        email: "claire@bennett.example",
        address: "Flinders Street, Melbourne"
      },
      items: [
        {
          id: "li_va_1",
          description: "Monthly Technical VA & Operations Retainer (20 hrs/mo — Inbox, Calendar & Client Ops)",
          qty: 1,
          rate: 650
        },
        {
          id: "li_va_2",
          description: "Workflow Automation Setup (Client Intake Form → Google Sheets + Email Alerts)",
          qty: 1,
          rate: 300
        },
        {
          id: "li_va_3",
          description: "SOP Documentation & Client Portal Cleanup",
          qty: 4,
          rate: 35
        }
      ],
      discountPercent: 5,
      taxLabel: "GST",
      taxPercent: 0,
      depositPaid: 0,
      paymentInstructions:
        "Wise Business (USD / AUD): james@studio.example\nInternational Wire available upon request • Net 14 Days",
      notes:
        "Quote valid for 14 days. Click 'Invoice' above to convert this scope into a final billing copy.",
      signatureLine: "Prepared by James Ong — Technical Virtual Assistant"
    });
  }

  root.QIGPresets = {
    getPreset: getPreset
  };
})(window);
