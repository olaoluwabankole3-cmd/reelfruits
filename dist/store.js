(() => {
  const catalog = reelFruitCatalog;
  const money = n => "₦" + n.toLocaleString("en-NG");
  const status = document.querySelector("#store-status");
  const items = document.querySelector("#saved-items");
  const read = key => {
    try {
      const data = JSON.parse(localStorage.getItem("reelfruit-" + key));
      return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch {
      return {};
    }
  };
  const save = (key, data) => {
    try {
      localStorage.setItem("reelfruit-" + key, JSON.stringify(data));
      return true;
    } catch {
      if (status) status.textContent = "Browser storage is unavailable.";
      return false;
    }
  };

  const filters = document.querySelector(".catalog-controls");
  if (filters) {
    const grid = document.querySelector("#store-grid");
    const cards = [...grid.querySelectorAll(".store-product")];
    const query = new URLSearchParams(location.search);
    for (const key of ["q", "type", "sort"]) filters.elements[key].value = query.get(key) || "";

    const update = () => {
      const values = new FormData(filters);
      const phrase = values.get("q").trim().toLowerCase();
      const type = values.get("type");
      const order = values.get("sort");
      const ordered = [...cards];
      if (order === "az") ordered.sort((a,b) => catalog[a.dataset.product].name.localeCompare(catalog[b.dataset.product].name));
      if (order === "low") ordered.sort((a,b) => Number(a.dataset.price) - Number(b.dataset.price));
      if (order === "high") ordered.sort((a,b) => Number(b.dataset.price) - Number(a.dataset.price));
      let count = 0;
      for (const card of ordered) {
        const searchable = (catalog[card.dataset.product].name + " " + card.dataset.type).toLowerCase();
        card.hidden = Boolean((type && card.dataset.type !== type) || !searchable.includes(phrase));
        if (!card.hidden) count++;
        grid.append(card);
      }
      document.querySelector("#catalog-status").textContent = count === 0 ? "No products match. Try a different search."
        : count + (count === 1 ? " product" : " products");
    };
    filters.addEventListener("submit", event => {
      event.preventDefault();
      const url = new URL(location.href);
      const values = new FormData(filters);
      for (const [key,value] of values) {
        if (value) url.searchParams.set(key,value);
        else url.searchParams.delete(key);
      }
      history.replaceState(null,"",url);
      update();
    });
    update();
  }

  for (const button of document.querySelectorAll("[data-save], [data-add]")) {
    const slug = button.dataset.save || button.dataset.add;
    const isSave = Boolean(button.dataset.save);
    const key = isSave ? "saved" : "bag";
    const reflect = data => {
      if (!isSave) return;
      button.setAttribute("aria-pressed", String(Boolean(data[slug])));
      button.textContent = data[slug] ? "Saved" : "Save";
    };
    reflect(read(key));
    button.addEventListener("click", () => {
      const data = read(key);
      const size = document.querySelector("#pack-size")?.value;
      const id = !isSave && size ? slug + "::" + size : slug;
      if (isSave && data[id]) delete data[id];
      else data[id] = isSave ? 1 : Math.min(99,(Number(data[id]) || 0) + 1);
      if (!save(key,data)) return;
      reflect(data);
      if (status) status.textContent = isSave
        ? (data[slug] ? "Added to saved snacks." : "Removed from saved snacks.")
        : "Added to your demo bag.";
    });
  }

  if (!items) return;
  const mode = items.dataset.mode;
  function render(focusIndex) {
    const data = read(mode);
    items.replaceChildren();
    const visible = Object.keys(data).filter(id => Object.hasOwn(catalog,id.split("::")[0]) && Number(data[id]) > 0);
    if (!visible.length) {
      const empty = document.createElement("p");
      empty.textContent = mode === "bag" ? "Your demo bag is empty." : "You haven’t saved any snacks yet.";
      items.append(empty);
      if (focusIndex !== undefined) items.parentElement.querySelector("a")?.focus();
      return;
    }
    const list = document.createElement("ul");
    list.className = "bag-list";
    const controls = visible.map((id,index) => {
      const [slug,size] = id.split("::");
      const item = catalog[slug];
      const row = document.createElement("li");
      const img = document.createElement("img");
      const info = document.createElement("div");
      const link = document.createElement("a");
      const details = document.createElement("p");
      const remove = document.createElement("button");
      row.className = "bag-row";
      img.src = item.image;
      img.alt = "";
      link.href = "/product/" + slug + "/";
      link.textContent = item.name;
      details.textContent = mode === "bag" ? "Quantity " + data[id] + " · " + (size || "Pack") : money(item.price) + " reference price";
      remove.type = "button";
      remove.className = "button outline";
      remove.textContent = mode === "bag" ? "Remove one" : "Remove";
      remove.setAttribute("aria-label", remove.textContent + " " + item.name + (size ? ", " + size : ""));
      remove.addEventListener("click", () => {
        const current = read(mode);
        if (mode === "bag" && Number(current[id]) > 1) current[id]--;
        else delete current[id];
        if (save(mode,current)) {
          status.textContent = "Removed " + item.name + ".";
          render(index);
        }
      });
      info.append(link,details);
      row.append(img,info,remove);
      list.append(row);
      return remove;
    });
    items.append(list);
    if (focusIndex !== undefined) controls[Math.min(focusIndex, controls.length - 1)].focus();
  }
  render();
})();
