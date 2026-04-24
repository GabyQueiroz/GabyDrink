const drinksMenu = [
  "Caipirinha de limao",
  "Caipirinha 3 limoes",
  "Aperol",
  "Pisco sour",
  "Moscow mule",
  "Logoon Blue",
  "Caipirinha de Tangerina",
  "Gin tonica",
];

const sugarLevels = [
  "mais açúcar",
  "normal",
  "menos açúcar",
  "sem açúcar",
];

const drinkProfiles = {
  "Caipirinha de limao": {
    sweetness: "equilibrado",
    spirit: "cachaca",
    citrus: true,
    description: "Clássica, cítrica e refrescante para quem gosta de um sabor direto.",
  },
  "Caipirinha 3 limoes": {
    sweetness: "menos doce",
    spirit: "cachaca",
    citrus: true,
    description: "Mais intensa e cítrica, ótima para quem quer sentir bastante o limão.",
  },
  Aperol: {
    sweetness: "equilibrado",
    spirit: "aperitivo",
    citrus: true,
    description: "Leve, elegante e fácil de beber, com toque amargo e refrescante.",
  },
  "Pisco sour": {
    sweetness: "equilibrado",
    spirit: "pisco",
    citrus: true,
    description: "Cremoso, sofisticado e cítrico na medida.",
  },
  "Moscow mule": {
    sweetness: "mais doce",
    spirit: "vodka",
    citrus: false,
    description: "Espumante, aromático e com perfil mais macio.",
  },
  "Logoon Blue": {
    sweetness: "mais doce",
    spirit: "vodka",
    citrus: false,
    description: "Visual marcante e perfil mais adocicado, ideal para quem quer algo divertido.",
  },
  "Caipirinha de Tangerina": {
    sweetness: "mais doce",
    spirit: "cachaca",
    citrus: true,
    description: "Frutada e cítrica com um lado mais suave que a de limão.",
  },
  "Gin tonica": {
    sweetness: "menos doce",
    spirit: "gin",
    citrus: false,
    description: "Refrescante, aromática e menos doce, perfeita para um paladar mais seco.",
  },
};

const storageKey = "appdrink-orders";

const menuList = document.getElementById("menu-list");
const drinkSelect = document.getElementById("drink-select");
const sugarOptions = document.getElementById("sugar-options");
const orderForm = document.getElementById("order-form");
const orderFeedback = document.getElementById("order-feedback");
const aiForm = document.getElementById("ai-form");
const aiResult = document.getElementById("ai-result");
const ordersList = document.getElementById("orders-list");
const ordersEmpty = document.getElementById("orders-empty");
const ordersCount = document.getElementById("orders-count");
const adminFilter = document.getElementById("admin-filter");
const clearOrdersButton = document.getElementById("clear-orders");
const exportOrdersButton = document.getElementById("export-orders");

function populateMenu() {
  menuList.innerHTML = drinksMenu.map((drink) => `<li>${drink}</li>`).join("");

  drinkSelect.innerHTML = `
    <option value="">Selecione um drink</option>
    ${drinksMenu.map((drink) => `<option value="${drink}">${drink}</option>`).join("")}
  `;

  adminFilter.innerHTML = `
    <option value="todos">Todos os drinks</option>
    ${drinksMenu.map((drink) => `<option value="${drink}">${drink}</option>`).join("")}
  `;

  sugarOptions.innerHTML = sugarLevels
    .map(
      (level, index) => `
        <label class="sugar-chip" for="sugar-${index}">
          <input
            type="radio"
            id="sugar-${index}"
            name="sugar"
            value="${level}"
            ${index === 1 ? "checked" : ""}
          >
          <span>${level}</span>
        </label>
      `
    )
    .join("");
}

function getOrders() {
  const raw = localStorage.getItem(storageKey);
  return raw ? JSON.parse(raw) : [];
}

function saveOrders(orders) {
  localStorage.setItem(storageKey, JSON.stringify(orders));
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(dateString));
}

function showFeedback(message, type) {
  orderFeedback.textContent = message;
  orderFeedback.className = `feedback ${type}`;
}

function scoreDrink(profile, preferences) {
  let score = 0;

  if (preferences.taste === profile.sweetness) {
    score += 4;
  }

  if (preferences.taste === "mais cítrico" && profile.citrus) {
    score += 4;
  }

  if (preferences.spirit === "sem preferencia") {
    score += 2;
  } else if (preferences.spirit === profile.spirit) {
    score += 5;
  }

  if (preferences.sugar === "mais açúcar" && profile.sweetness === "mais doce") {
    score += 3;
  }

  if (preferences.sugar === "normal" && profile.sweetness === "equilibrado") {
    score += 3;
  }

  if (
    (preferences.sugar === "menos açúcar" || preferences.sugar === "sem açúcar") &&
    profile.sweetness === "menos doce"
  ) {
    score += 3;
  }

  return score;
}

function suggestDrink(preferences) {
  const ranked = drinksMenu
    .map((drink) => ({
      drink,
      score: scoreDrink(drinkProfiles[drink], preferences),
    }))
    .sort((a, b) => b.score - a.score);

  const bestMatch = ranked[0];
  const details = drinkProfiles[bestMatch.drink];

  return {
    drink: bestMatch.drink,
    reason: details.description,
    sugar: preferences.sugar,
  };
}

function renderOrders() {
  const selectedDrink = adminFilter.value;
  const orders = getOrders();
  const filteredOrders =
    selectedDrink && selectedDrink !== "todos"
      ? orders.filter((order) => order.drink === selectedDrink)
      : orders;

  ordersCount.textContent = `${filteredOrders.length} pedido${filteredOrders.length === 1 ? "" : "s"}`;

  if (!filteredOrders.length) {
    ordersEmpty.style.display = "block";
    ordersList.innerHTML = "";
    return;
  }

  ordersEmpty.style.display = "none";
  ordersList.innerHTML = filteredOrders
    .slice()
    .reverse()
    .map(
      (order) => `
        <article class="order-card">
          <div class="order-topline">
            <div>
              <h3>${order.customerName}</h3>
              <p class="order-meta">${formatDate(order.createdAt)}</p>
            </div>
            <div class="order-tags">
              <span class="tag">${order.drink}</span>
              <span class="tag">${order.sugar}</span>
            </div>
          </div>
          ${order.notes ? `<p class="admin-note">${order.notes}</p>` : ""}
        </article>
      `
    )
    .join("");
}

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(orderForm);
  const customerName = formData.get("customerName")?.toString().trim();
  const drink = formData.get("drink")?.toString();
  const sugar = formData.get("sugar")?.toString();
  const notes = formData.get("notes")?.toString().trim();

  if (!customerName || !drink || !sugar) {
    showFeedback("Preencha nome, drink e preferência de açúcar para enviar o pedido.", "error");
    return;
  }

  const orders = getOrders();
  orders.push({
    id: crypto.randomUUID(),
    customerName,
    drink,
    sugar,
    notes,
    createdAt: new Date().toISOString(),
  });

  saveOrders(orders);
  orderForm.reset();
  document.getElementById("sugar-1").checked = true;
  showFeedback(`Pedido de ${customerName} enviado com sucesso.`, "success");
  renderOrders();
});

aiForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const preferences = {
    taste: document.getElementById("taste-profile").value,
    spirit: document.getElementById("spirit-profile").value,
    sugar: document.getElementById("ai-sugar").value,
  };

  if (!preferences.taste || !preferences.spirit || !preferences.sugar) {
    aiResult.innerHTML = `<p class="result-placeholder">Preencha as três preferências para receber uma sugestão.</p>`;
    return;
  }

  const suggestion = suggestDrink(preferences);

  aiResult.innerHTML = `
    <h3>Sugestão da IA: ${suggestion.drink}</h3>
    <p><strong>Por que combina com você:</strong> ${suggestion.reason}</p>
    <p><strong>Nível de açúcar indicado:</strong> ${suggestion.sugar}</p>
    <p>Se quiser, você já pode selecionar esse drink no formulário ao lado e enviar o pedido.</p>
  `;
});

adminFilter.addEventListener("change", renderOrders);

clearOrdersButton.addEventListener("click", () => {
  const hasOrders = getOrders().length > 0;

  if (!hasOrders) {
    return;
  }

  const confirmed = window.confirm("Tem certeza que deseja apagar todos os pedidos salvos neste navegador?");
  if (!confirmed) {
    return;
  }

  saveOrders([]);
  renderOrders();
  showFeedback("Os pedidos foram limpos pelo admin.", "success");
});

exportOrdersButton.addEventListener("click", () => {
  const orders = getOrders();
  const blob = new Blob([JSON.stringify(orders, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pedidos-drinks.json";
  link.click();
  URL.revokeObjectURL(url);
});

populateMenu();
renderOrders();
