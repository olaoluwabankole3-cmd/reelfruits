const products = [
  { id: "mango", name: "Gently dried mango", fruit: "Mango", tint: "#ffc889" },
  { id: "pineapple", name: "Gently dried pineapple", fruit: "Pineapple", tint: "#f8df86" },
  { id: "coconut", name: "Unsweetened coconut chips", fruit: "Coconut", tint: "#bbdfbd" },
];
const catalog = document.querySelector("#products");
const template = document.querySelector("#product-template");
const summaryTotal = document.querySelector("#summary-total");
const summaryList = document.querySelector("#selection");
const quoteSelection = document.querySelector("#quote-selection");
const shelf = document.querySelector(".mini-shelf");
const emptyShelf = document.querySelector("#empty-shelf");
const quote = document.querySelector("#quote");
const quoteButton = document.querySelector("#open-quote");
const form = document.querySelector("#quote-form");
const result = document.querySelector("#quote-result");
const quantities = Object.fromEntries(products.map(({ id }) => [id, 0]));

function formatCartons(quantity) {
  return quantity + (quantity === 1 ? " carton" : " cartons");
}

function populateSelection(list, active) {
  list.replaceChildren(...active.map(({ name, id }) => {
    const row = document.createElement("li");
    const label = document.createElement("span");
    const quantity = document.createElement("strong");
    label.textContent = name;
    quantity.textContent = formatCartons(quantities[id]);
    row.append(label, quantity);
    return row;
  }));
}

function updateSummary() {
  const active = products.filter(({ id }) => quantities[id] > 0);
  const total = active.reduce((count, { id }) => count + quantities[id], 0);
  summaryTotal.textContent = formatCartons(total);
  emptyShelf.hidden = total > 0;
  quoteButton.disabled = total === 0;
  populateSelection(summaryList, active);
  for (const { id } of products) {
    const slot = shelf.querySelector('[data-pack="' + id + '"]');
    slot.classList.toggle("stocked", quantities[id] > 0);
    slot.querySelector("img").hidden = quantities[id] === 0;
    slot.querySelector(".shelf-count").textContent = quantities[id] || "";
  }
}

for (const { id, name, fruit, tint } of products) {
  const card = template.content.firstElementChild.cloneNode(true);
  const image = card.querySelector(".pack-shot");
  const add = card.querySelector(".add");
  const control = card.querySelector(".quantity");
  const output = control.querySelector("output");
  const [decrease, increase] = control.querySelectorAll("button");
  const slot = document.createElement("div");
  const pack = document.createElement("img");
  const count = document.createElement("span");
  const shelfLabel = document.createElement("span");

  card.id = id;
  card.style.setProperty("--tint", tint);
  card.querySelector("h3").textContent = name;
  image.src = "assets/" + id + ".webp";
  card.querySelector(".first-cut").src = "assets/" + id + "-dried.webp";
  card.querySelector(".second-cut").src = "assets/" + id + "-dried-alt.webp";
  pack.src = image.getAttribute("src");
  pack.alt = "";
  pack.width = 118;
  pack.height = 182;
  pack.hidden = true;
  slot.className = "shelf-slot";
  slot.dataset.pack = id;
  count.className = "shelf-count";
  shelfLabel.className = "shelf-label";
  shelfLabel.textContent = fruit;
  slot.append(pack, count, shelfLabel);
  shelf.append(slot);
  add.setAttribute("aria-label", "Add " + name + " to shelf");
  decrease.setAttribute("aria-label", "Remove one carton of " + name);
  increase.setAttribute("aria-label", "Add one carton of " + name);

  function changeQuantity(delta) {
    const previous = quantities[id];
    const amount = Math.min(999, Math.max(0, previous + delta));
    quantities[id] = amount;
    add.hidden = amount > 0;
    control.hidden = amount === 0;
    card.classList.toggle("on-shelf", amount > 0);
    output.value = formatCartons(amount);
    output.setAttribute("aria-label", formatCartons(amount) + " of " + name);
    increase.disabled = amount >= 999;
    if (previous === 0) increase.focus();
    if (amount === 0) add.focus();
    updateSummary();
  }
  add.addEventListener("click", () => changeQuantity(1));
  decrease.addEventListener("click", () => changeQuantity(-1));
  increase.addEventListener("click", () => changeQuantity(1));
  catalog.append(card);
}

quoteButton.addEventListener("click", () => {
  const active = products.filter(({ id }) => quantities[id] > 0);
  populateSelection(quoteSelection, active);
  form.hidden = false;
  result.hidden = true;
  quote.showModal();
  form.elements.shop.focus();
});

document.querySelector("#sample-details").addEventListener("click", () => {
  form.elements.shop.value = "Demo Corner Market";
  form.elements.city.value = "Yaba, Lagos";
  form.elements.email.value = "buyer@example.com";
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  document.querySelector("#request-contact").textContent =
    [data.get("shop"), data.get("city"), data.get("email")].map(value => value.trim()).join(" · ");
  form.hidden = true;
  result.hidden = false;
  document.querySelector("#result-title").focus();
});

for (const id of ["close-quote", "finish-quote"]) {
  document.getElementById(id).addEventListener("click", () => quote.close());
}
quote.addEventListener("close", () => quoteButton.focus());

updateSummary();
