(() => {
  const form = document.getElementById("checkout-form");
  if (!form) return;
  const $ = (s) => document.querySelector(s);
  const f = form.elements;
  const eur = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
  });
  const VAT = 0.2; // mock rate
  const PLANS = JSON.parse(form.dataset.plans); // defined in the form's data-plans attribute
  const params = new URLSearchParams(location.search);
  const key = Object.hasOwn(PLANS, params.get("plan"))
    ? params.get("plan")
    : Object.keys(PLANS)[0];
  const plan = PLANS[key]; // chosen via the links on the pricing page
  const val = (id) => f[id].value.trim();

  $("#plan-name").textContent = plan.name;
  f.seats.min = plan.min;
  f.seats.max = plan.max;
  $("#h-seats").textContent = `${plan.name}: ${plan.min} to ${plan.max} seats.`;
  const preset = parseInt(params.get("seats"), 10);
  f.seats.value = preset >= plan.min && preset <= plan.max ? preset : plan.min;

  function calc() {
    const n = Number(f.seats.value);
    const ok = Number.isInteger(n) && n >= plan.min && n <= plan.max;
    const net = ok ? n * plan.price : 0;
    const rate = f.country.value === "AT" ? VAT : 0;
    return { n, ok, net, rate, vat: net * rate, total: net * (1 + rate) };
  }

  function render() {
    const k = calc(),
      m = (x) => (k.ok ? eur.format(x) : "–");
    $("#s-plan").textContent = plan.name;
    $("#s-seats").textContent = k.ok
      ? `${k.n} × ${eur.format(plan.price)}`
      : "–";
    $("#s-net").textContent = m(k.net);
    $("#s-vat-label").textContent = k.rate
      ? `VAT (${Math.round(k.rate * 100)}%)`
      : "VAT";
    $("#s-vat").textContent = m(k.vat);
    const notes = {
      AT: "Austrian VAT of 20% applies.",
      EU: "Reverse charge: no VAT is charged, the customer accounts for it. Needs a valid EU VAT ID.",
      NON: "Outside the EU: no Austrian VAT is charged.",
    };
    $("#s-note").textContent =
      notes[f.country.value] + " Mock rules, not tax advice.";
    $("#s-live").textContent = k.ok
      ? `Total due: ${eur.format(k.total)}`
      : "Enter a valid number of seats.";
  }
  render();
  form.addEventListener("input", render);
  form.addEventListener("change", render);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.querySelectorAll(".error").forEach((p) => {
      p.textContent = "";
    });
    form
      .querySelectorAll("[aria-invalid]")
      .forEach((i) => i.removeAttribute("aria-invalid"));
    const errs = [],
      add = (id, msg) => errs.push([id, msg]);
    if (!calc().ok)
      add(
        "seats",
        `Enter a whole number of seats from ${plan.min} to ${plan.max}.`,
      );
    [
      ["company", "Enter your company name."],
      ["street", "Enter the street and house number."],
      ["zip", "Enter the postcode."],
      ["city", "Enter the city."],
      ["contact", "Enter the name of the contact person."],
    ].forEach(([id, msg]) => {
      if (!val(id)) add(id, msg);
    });
    if (f.country.value === "EU" && !val("vat"))
      add("vat", "Enter your EU VAT ID for the reverse charge.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("email")))
      add("email", "Enter an email address like name@company.example.");
    if (!f.b2b.checked)
      add("b2b", "Confirm that you are ordering as a business.");

    if (!f.terms.checked)
      add("terms", "Accept the terms and the licence to continue.");
    errs.sort((a, b) =>
      f[a[0]].compareDocumentPosition(f[b[0]]) &
      Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1,
    );

    if (errs.length) {
      // Each message sits next to its field and is read via aria-describedby; focus the first one.
      errs.forEach(([id, msg]) => {
        $("#err-" + id).textContent = "Error: " + msg;
        f[id].setAttribute("aria-invalid", "true");
      });
      f[errs[0][0]].focus();
      return;
    }
    const rnd = (n, chars) =>
      Array.from(
        crypto.getRandomValues(new Uint32Array(n)),
        (v) => chars[v % chars.length],
      ).join("");
    $("#c-order").textContent = "PAN-" + rnd(6, "0123456789");

    $("#c-company").textContent = val("company");
    $("#c-email").textContent = val("email");
    const t = $("#summary-table").cloneNode(true);
    t.removeAttribute("id");
    t.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    const total = document.createElement("p");
    total.className = "price";
    total.textContent = $("#s-live").textContent;
    $("#c-summary").replaceChildren(t, total);
    $("#checkout-view").hidden = true;
    document.title = "Order received (mock) | Panopticon";
    $("#confirmation").hidden = false;
    $("#confirm-h").focus();
  });
})();
