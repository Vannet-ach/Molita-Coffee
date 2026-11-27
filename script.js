/* ==========================================================================
   Molita Coffee
   1. Data   2. Helpers   3. Theme   4. Cup builder   5. Menu   6. Order   7. Start
   ========================================================================== */


/* 1. Data
   -------------------------------------------------------------------------- */

// n = name, c = category, p = price, d = description, k = dot color
const MENU = [
  { n: "Espresso",          c: "Hot",   p: 2.2, d: "Double shot, thick crema, dark chocolate finish.",  k: "#3b2214" },
  { n: "Americano",         c: "Hot",   p: 2.5, d: "Espresso lengthened with hot water. Clean and bold.", k: "#4a2c1a" },
  { n: "Latte",             c: "Hot",   p: 3.5, d: "Steamed milk over a smooth double shot.",           k: "#b98a62" },
  { n: "Cappuccino",        c: "Hot",   p: 3.5, d: "Equal parts espresso, milk and dense foam.",        k: "#a57650" },
  { n: "Iced Latte",        c: "Cold",  p: 3.9, d: "Double shot poured over ice and cold milk.",        k: "#c9a07c" },
  { n: "Coconut Cold Brew", c: "Cold",  p: 4.2, d: "12-hour cold brew with fresh coconut water.",       k: "#6b8f71" },
  { n: "Palm Sugar Coffee", c: "Cold",  p: 4.0, d: "Iced coffee sweetened with Kampot palm sugar.",     k: "#8a5a2b" },
  { n: "Jasmine Tea",       c: "Tea",   p: 2.8, d: "Whole-leaf green tea scented with jasmine.",        k: "#d8c76a" },
  { n: "Lemongrass Ginger", c: "Tea",   p: 3.0, d: "Caffeine-free, steeped with fresh lemongrass.",     k: "#9cbf6a" },
  { n: "Butter Croissant",  c: "Bites", p: 2.6, d: "Baked each morning. Flaky outside, soft inside.",   k: "#d9a441" },
  { n: "Banana Bread",      c: "Bites", p: 2.4, d: "Moist loaf with toasted walnuts.",                  k: "#c28e3a" },
];

// p = base price, k = liquid color, milk = can add milk (1) or not (0)
const DRINKS = {
  "Latte":      { p: 3.5, k: "#b98a62", milk: 1 },
  "Cappuccino": { p: 3.5, k: "#a57650", milk: 1 },
  "Flat White": { p: 3.8, k: "#9c6e48", milk: 1 },
  "Americano":  { p: 2.5, k: "#3b2214", milk: 0 },
};

// [label, extra price, liquid height in the cup drawing]
const SIZES = [
  ["Small",  0,   60],
  ["Medium", 0.5, 85],
  ["Large",  1,   110],
];

// [label, extra price]
const MILKS = [
  ["Dairy",   0],
  ["Oat",     0.6],
  ["Coconut", 0.5],
];

const CUP_BOTTOM = 170;   // y position of the bottom of the cup drawing
const TOAST_MS = 2200;

const state = {
  size: 1,                // index in SIZES
  milk: 0,                // index in MILKS
  category: "All",
  cart: [],
};


/* 2. Helpers
   -------------------------------------------------------------------------- */

const $ = (selector) => document.querySelector(selector);
const money = (value) => "$" + value.toFixed(2);

let toastTimer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("on"), TOAST_MS);
}


/* 3. Theme
   -------------------------------------------------------------------------- */

$("#themeBtn").onclick = () => {
  const root = document.documentElement;
  const isDark = getComputedStyle(root).colorScheme === "dark";
  root.dataset.theme = isDark ? "light" : "dark";
};


/* 4. Cup builder
   -------------------------------------------------------------------------- */

const drinkSelect = $("#drink");

function setupBuilder() {
  Object.keys(DRINKS).forEach((name) => drinkSelect.add(new Option(name, name)));
  drinkSelect.onchange = drawBuilder;

  renderRadios($("#sizeOptions"), "size", SIZES, state.size);
  renderRadios($("#milkOptions"), "milk", MILKS, state.milk);

  $("#builderAdd").onclick = addBuiltDrink;
}

function renderRadios(container, name, options, selected) {
  container.innerHTML = options
    .map((option, i) => `
      <span>
        <input type="radio" name="${name}" id="${name}${i}" value="${i}" ${i === selected ? "checked" : ""}>
        <label for="${name}${i}">${option[0]}</label>
      </span>`)
    .join("");

  container.querySelectorAll("input").forEach((input) => {
    input.onchange = () => {
      state[name] = Number(input.value);
      drawBuilder();
    };
  });
}

function currentBuild() {
  const drink = DRINKS[drinkSelect.value];
  const sizeExtra = SIZES[state.size][1];
  const milkExtra = drink.milk ? MILKS[state.milk][1] : 0;
  return { drink, price: drink.p + sizeExtra + milkExtra };
}

function drawBuilder() {
  const { drink, price } = currentBuild();
  const height = SIZES[state.size][2];
  const liquid = $("#liquid");

  // Milk options only apply to drinks that take milk
  document.querySelectorAll("#milkOptions input").forEach((input) => {
    input.disabled = !drink.milk;
  });

  liquid.setAttribute("y", CUP_BOTTOM - height);
  liquid.setAttribute("height", height);
  liquid.setAttribute("fill", drink.k);

  $("#builderPrice").textContent = money(price);
}

function addBuiltDrink() {
  const { drink, price } = currentBuild();
  const size = SIZES[state.size][0];
  const milk = drink.milk ? `, ${MILKS[state.milk][0]} milk` : "";
  addToCart(drinkSelect.value, size + milk, price);
}


/* 5. Menu
   -------------------------------------------------------------------------- */

const CATEGORIES = ["All", ...new Set(MENU.map((item) => item.c))];

function drawTabs() {
  $("#tabs").innerHTML = CATEGORIES
    .map((c) => `<button aria-pressed="${c === state.category}" data-category="${c}">${c}</button>`)
    .join("");

  $("#tabs").querySelectorAll("button").forEach((button) => {
    button.onclick = () => {
      state.category = button.dataset.category;
      drawTabs();
      drawGrid();
    };
  });
}

function menuCard(item) {
  return `
    <article class="item">
      <div class="dot" style="background:${item.k}"></div>
      <h3>${item.n}</h3>
      <p>${item.d}</p>
      <div class="foot">
        <span class="price">${money(item.p)}</span>
        <button class="add" data-name="${item.n}">Add</button>
      </div>
    </article>`;
}

function drawGrid() {
  const items = MENU.filter((item) => state.category === "All" || item.c === state.category);
  $("#grid").innerHTML = items.map(menuCard).join("");

  $("#grid").querySelectorAll(".add").forEach((button) => {
    button.onclick = () => {
      const item = MENU.find((m) => m.n === button.dataset.name);
      addToCart(item.n, "", item.p);
    };
  });
}


/* 6. Order (cart)
   -------------------------------------------------------------------------- */

function addToCart(name, detail, price) {
  const key = `${name}|${detail}`;
  const existing = state.cart.find((line) => line.key === key);

  if (existing) {
    existing.qty++;
  } else {
    state.cart.push({ key, name, detail, price, qty: 1 });
  }

  renderCart();
  toast(`${name} added to your order`);
}

function cartLine(line, index) {
  const detail = line.detail ? `${line.detail} · ` : "";
  return `
    <div class="line">
      <div>${line.name}<small>${detail}${money(line.price)}</small></div>
      <div class="qty">
        <button data-index="${index}" data-change="-1" aria-label="Remove one ${line.name}">−</button>
        <span>${line.qty}</span>
        <button data-index="${index}" data-change="1" aria-label="Add one ${line.name}">+</button>
      </div>
    </div>`;
}

function renderCart() {
  const { cart } = state;
  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  const total = cart.reduce((sum, line) => sum + line.qty * line.price, 0);

  $("#count").textContent = count;
  $("#total").textContent = money(total);
  $("#checkout").disabled = count === 0;

  $("#lines").innerHTML = count
    ? cart.map(cartLine).join("")
    : '<p class="empty">Your order is empty. Add a drink from the menu.</p>';

  $("#lines").querySelectorAll("button").forEach((button) => {
    button.onclick = () => changeQuantity(Number(button.dataset.index), Number(button.dataset.change));
  });
}

function changeQuantity(index, change) {
  const line = state.cart[index];
  line.qty += change;
  if (line.qty < 1) state.cart.splice(index, 1);
  renderCart();
}

function placeOrder() {
  state.cart = [];
  renderCart();
  $("#cart").close();
  toast("Order placed. It will be ready in about 8 minutes.");
}

$("#cartBtn").onclick = () => $("#cart").showModal();
$("#closeCart").onclick = () => $("#cart").close();
$("#checkout").onclick = placeOrder;

// Click on the dark backdrop closes the dialog
$("#cart").addEventListener("click", (event) => {
  if (event.target.id === "cart") event.target.close();
});


/* 7. Start
   -------------------------------------------------------------------------- */

setupBuilder();
drawBuilder();
drawTabs();
drawGrid();
renderCart();
