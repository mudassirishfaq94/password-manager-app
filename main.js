const state = {
  categories: [],
  entries: [],
  activeCategory: null,
};

const elements = {
  categoryList: document.getElementById("categoryList"),
  categoryForm: document.getElementById("categoryForm"),
  categoryName: document.getElementById("categoryName"),
  categoryColor: document.getElementById("categoryColor"),
  categoryType: document.getElementById("categoryType"),
  resetFilterBtn: document.getElementById("resetFilterBtn"),
  categorySelect: document.getElementById("categorySelect"),
  entryForm: document.getElementById("entryForm"),
  entryList: document.getElementById("entryList"),
  entryCount: document.getElementById("entryCount"),
  categoryCount: document.getElementById("categoryCount"),
  healthScore: document.getElementById("healthScore"),
  healthProgress: document.getElementById("healthProgress"),
  vaultHealthLabel: document.getElementById("vaultHealthLabel"),
  searchInput: document.getElementById("searchInput"),
  generatePassword: document.getElementById("generatePassword"),
};

const baseCategories = [
  { name: "Apps & Services", color: "#4d7cfe", type: "apps" },
  { name: "Finance", color: "#f97316", type: "finance" },
  { name: "Cards", color: "#14b8a6", type: "cards" },
  { name: "Authentication", color: "#38bdf8", type: "auth" },
];

const renderCategories = () => {
  const list = state.categories.map((cat) => {
    const activeClass = state.activeCategory === cat.name ? "active" : "";
    return `
      <li class="${activeClass}" data-name="${cat.name}" style="border-color:${cat.color}">
        <span>${cat.name}</span>
        <span class="category-list__meta">${cat.type}</span>
      </li>`;
  });
  elements.categoryList.innerHTML = list.join("") || "<p class='entry-list__hint'>No categories yet.</p>";
  elements.categorySelect.innerHTML = state.categories
    .map((cat) => `<option value="${cat.name}">${cat.name}</option>`)
    .join("");
  elements.categoryCount.textContent = state.categories.length;
};

const renderEntries = () => {
  const filtered = state.entries.filter((entry) =>
    state.activeCategory ? entry.category === state.activeCategory : true
  );

  const visible = filtered.filter((entry) => {
    const term = elements.searchInput.value.trim().toLowerCase();
    if (!term) return true;
    return (
      entry.title.toLowerCase().includes(term) ||
      entry.username.toLowerCase().includes(term) ||
      (entry.url || "").toLowerCase().includes(term)
    );
  });

  elements.entryCount.textContent = state.entries.length;

  const healthScore = Math.max(50, Math.min(100, 70 + state.entries.length * 2));
  elements.healthScore.textContent = `${healthScore}%`;
  elements.healthProgress.style.width = `${healthScore}%`;
  elements.vaultHealthLabel.textContent = healthScore > 80 ? "Strong" : healthScore > 60 ? "Good" : "Monitor";

  if (!visible.length) {
    elements.entryList.innerHTML = `
      <p class="entry-list__hint">Add a credential to see it here.</p>`;
    return;
  }

  elements.entryList.innerHTML = visible
    .map((entry) => {
      return `
        <article class="entry-card">
          <div class="entry-card__title">
            <strong>${entry.title}</strong>
            <span class="pill" style="border-color:${entry.color};color:${entry.color}">${entry.category}</span>
          </div>
          <p class="entry-card__meta">${entry.username} · ${entry.type} · ${entry.priority}</p>
          <div class="entry-card__actions">
            <button class="ghost-btn" data-copy="${entry.password}">Copy</button>
            <span class="entry-card__meta">${entry.url || "No URL"}</span>
          </div>
        </article>`;
    })
    .join("");
};

const addCategory = (category) => {
  state.categories.push(category);
  renderCategories();
};

const addEntry = (entry) => {
  state.entries.unshift(entry);
  renderEntries();
};

elements.categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const newCategory = {
    name: elements.categoryName.value.trim(),
    color: elements.categoryColor.value,
    type: elements.categoryType.value,
  };
  if (!newCategory.name) return;
  addCategory(newCategory);
  elements.categoryForm.reset();
});

elements.resetFilterBtn.addEventListener("click", () => {
  state.activeCategory = null;
  renderCategories();
  renderEntries();
});

elements.categoryList.addEventListener("click", (event) => {
  const target = event.target.closest("li");
  if (!target) return;
  state.activeCategory = target.dataset.name;
  renderCategories();
  renderEntries();
});

elements.searchInput.addEventListener("input", renderEntries);

elements.entryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  const entry = {
    title: form.get("title"),
    username: form.get("username"),
    password: form.get("password"),
    category: form.get("category"),
    url: form.get("url"),
    notes: form.get("notes"),
    type: form.get("entryType"),
    priority: form.get("priority"),
    color: state.categories.find((cat) => cat.name === form.get("category"))?.color || "#4d7cfe",
    createdAt: new Date().toISOString(),
  };
  addEntry(entry);
  event.target.reset();
});

elements.generatePassword.addEventListener("click", () => {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()";
  const password = Array.from({ length: 16 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  elements.entryForm.querySelector("input[name=password]").value = password;
});

document.addEventListener("click", (event) => {
  const copyBtn = event.target.closest("[data-copy]");
  if (!copyBtn) return;
  navigator.clipboard.writeText(copyBtn.dataset.copy);
  copyBtn.textContent = "Copied";
  setTimeout(() => (copyBtn.textContent = "Copy"), 1000);
});

baseCategories.forEach(addCategory);
renderEntries();
