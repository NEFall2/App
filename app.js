// =========================================================================
// 1. CONFIGURATION & ÉTAT DE L'APPLICATION
// =========================================================================
const ENV_API_KEY = ""; // Clé Gemini optionnelle (AIzaSy...)
const MODEL_NAME = "gemini-2.5-flash";

// Renseigne tes infos Supabase ici
const SUPABASE_URL = "https://dtdnuhylhcsjpcaloclm.supabase.co";
const SUPABASE_KEY = "sb_publishable_O8vuhGfJ8GQhCZKiZFfwIQ_bfVz0L9E";

const supabaseClient =
  window.supabase && SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("TON-PROJET")
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;

const MEAL_CATEGORIES = [
  { id: "petit-dejeuner", label: "Petit-déjeuner", icon: "☀️" },
  { id: "dejeuner", label: "Déjeuner", icon: "🍽️" },
  { id: "diner", label: "Dîner", icon: "🌙" },
  { id: "collation", label: "Collations", icon: "🍎" }
];

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const localDate = new Date(now.getTime() - offset * 60000);
  return localDate.toISOString().split("T")[0];
}

let state = {
  selectedDate: getTodayISO(),
  dailyGoal: Number(localStorage.getItem("caloritrack_goal")) || 2000,
  customApiKey: localStorage.getItem("caloritrack_api_key") || "",
  logsByDate: JSON.parse(localStorage.getItem("caloritrack_logs") || "{}"),
  currentUser: null,
  authMode: "login", // "login" ou "register"
  lastSearchResults: []
};

function getActiveApiKey() {
  return (state.customApiKey && state.customApiKey.trim()) || ENV_API_KEY;
}

// =========================================================================
// 2. GESTION DES COMPTES & SYNCHRONISATION SUPABASE
// =========================================================================
async function saveState() {
  localStorage.setItem("caloritrack_goal", String(state.dailyGoal));
  localStorage.setItem("caloritrack_api_key", state.customApiKey || "");
  localStorage.setItem("caloritrack_logs", JSON.stringify(state.logsByDate));

  if (!supabaseClient || !state.currentUser) return;

  try {
    await supabaseClient.from("profiles_data").upsert({
      user_id: state.currentUser.id,
      daily_goal: state.dailyGoal,
      logs: state.logsByDate,
      updated_at: new Date().toISOString()
    });
  } catch (err) {
    console.warn("Erreur sauvegarde compte :", err.message);
  }
}

async function syncUserAccount(user) {
  state.currentUser = user;
  updateAuthUI();

  if (!supabaseClient || !user) return;

  const { data, error } = await supabaseClient
    .from("profiles_data")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.warn("Erreur lecture profil :", error.message);
    return;
  }

  if (data) {
    state.dailyGoal = Number(data.daily_goal) || 2000;
    state.logsByDate = data.logs || {};
    localStorage.setItem("caloritrack_goal", String(state.dailyGoal));
    localStorage.setItem("caloritrack_logs", JSON.stringify(state.logsByDate));
    renderDashboard();
  } else {
    // Premier démarrage du compte : on initialise la ligne en base
    await saveState();
  }
}

function updateAuthUI() {
  const authBtnLabel = document.getElementById("authButtonLabel");
  const loggedOutView = document.getElementById("loggedOutView");
  const loggedInView = document.getElementById("loggedInView");
  const loggedUserEmail = document.getElementById("loggedUserEmail");

  if (state.currentUser) {
    const email = state.currentUser.email || "Mon compte";
    authBtnLabel.textContent = email.split("@")[0];
    loggedOutView.classList.add("hidden");
    loggedInView.classList.remove("hidden");
    loggedUserEmail.textContent = email;
  } else {
    authBtnLabel.textContent = "Connexion";
    loggedOutView.classList.remove("hidden");
    loggedInView.classList.add("hidden");
  }
  renderDashboard();
}

function getEntriesForCurrentDate() {
  return state.logsByDate[state.selectedDate] || [];
}

function setEntriesForCurrentDate(entries) {
  state.logsByDate[state.selectedDate] = entries;
  saveState();
  renderDashboard();
}

// =========================================================================
// 3. UTILITAIRES & NOTIFICATIONS
// =========================================================================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");

  const styles = {
    success: "bg-slate-900 text-white border-slate-800",
    error: "bg-rose-600 text-white border-rose-700",
    info: "bg-blue-600 text-white border-blue-700"
  };

  toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-xl border shadow-lg text-xs sm:text-sm font-medium animate-fade-in ${styles[type] || styles.success}`;
  toast.innerHTML = `<span>${escapeHtml(message)}</span>`;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.25s ease";
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

// =========================================================================
// 4. MOTEUR DE RECHERCHE (IA + BASE LOCALE + OPENFOODFACTS)
// =========================================================================
async function searchCalories(query, forceOpenFoodFacts = false) {
  const trimmed = query.trim();
  if (!trimmed) return;

  const resultsContainer = document.getElementById("searchResultsContainer");
  const loadingEl = document.getElementById("searchLoading");
  const loadingText = document.getElementById("loadingText");
  const resultsList = document.getElementById("searchResultsList");
  const addAllBtn = document.getElementById("addAllResultsBtn");

  resultsContainer.classList.remove("hidden");
  loadingEl.classList.remove("hidden");
  resultsList.innerHTML = "";
  addAllBtn.classList.add("hidden");

  const apiKey = getActiveApiKey();

  if (!forceOpenFoodFacts && apiKey) {
    loadingText.textContent = `Analyse IA pour « ${trimmed} »...`;
    try {
      const aiItems = await fetchFromGeminiWithSearch(trimmed, apiKey);
      if (aiItems && aiItems.length > 0) {
        loadingEl.classList.add("hidden");
        renderSearchResults(aiItems, "IA Nutrition");
        return;
      }
    } catch (err) {
      console.warn("Repli IA :", err.message);
    }
  }

  if (!forceOpenFoodFacts) {
    const localItems = smartLocalParse(trimmed);
    if (localItems.length > 0) {
      loadingEl.classList.add("hidden");
      renderSearchResults(localItems, "Base Ciqual");
      return;
    }
  }

  loadingText.textContent = `Recherche produits pour « ${trimmed} »...`;
  try {
    const offItems = await fetchFromOpenFoodFacts(trimmed);
    if (offItems && offItems.length > 0) {
      loadingEl.classList.add("hidden");
      renderSearchResults(offItems, "OpenFoodFacts");
      return;
    }
  } catch (err) {
    console.warn("Repli OpenFoodFacts :", err.message);
  }

  loadingEl.classList.add("hidden");
  resultsList.innerHTML = `
    <div class="col-span-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
      <p class="text-sm font-medium text-slate-700">Aucun résultat pour « ${escapeHtml(trimmed)} ».</p>
      <p class="text-xs text-slate-500 mt-1">Essayez un terme plus simple ou utilisez l'ajout manuel.</p>
    </div>
  `;
}

async function fetchFromGeminiWithSearch(query, apiKey) {
  const prompt = `Tu es un expert nutritionniste. Analyse la demande suivante : "${query}".
Utilise tes connaissances nutritionnelles (tables Ciqual, USDA, marques et enseignes de restauration connues) pour fournir les valeurs nutritionnelles les plus précises possibles.
Si l'utilisateur mentionne plusieurs aliments dans une phrase (ex : "2 œufs, 100g de pain et un café"), décompose chaque aliment séparément avec la quantité demandée.
Si aucune quantité n'est précisée, utilise une portion standard réaliste (ou 100g).

Réponds UNIQUEMENT avec un tableau JSON valide respectant strictement ce format :
[
  {
    "name": "Nom clair de l'aliment en français",
    "portion": "Quantité (ex : 150g ou 1 unité)",
    "calories": 250,
    "protein": 20.5,
    "carbs": 12.0,
    "fat": 8.2,
    "source": "IA Nutrition"
  }
]`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData?.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join("")
    .trim();

  if (!rawText) throw new Error("Réponse IA vide");

  const parsed = JSON.parse(rawText);
  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error("Tableau vide");

  return parsed.map((item) => ({
    name: String(item.name || query),
    portion: String(item.portion || "100g"),
    calories: Math.max(0, Math.round(Number(item.calories) || 0)),
    protein: Math.max(0, Number((Number(item.protein) || 0).toFixed(1))),
    carbs: Math.max(0, Number((Number(item.carbs) || 0).toFixed(1))),
    fat: Math.max(0, Number((Number(item.fat) || 0).toFixed(1))),
    source: item.source || "IA Nutrition"
  }));
}

async function fetchFromOpenFoodFacts(query) {
  const gramMatch = query.match(/(\d+)\s*(g|gr|grammes|ml)\b/i);
  const targetGrams = gramMatch ? Number(gramMatch[1]) : 100;
  const cleanQuery = query.replace(/(\d+)\s*(g|gr|grammes|ml)\b/gi, "").trim() || query;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(cleanQuery)}&search_simple=1&action=process&json=1&page_size=6&lc=fr`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) throw new Error(`OFF HTTP ${res.status}`);
    const data = await res.json();

    if (!data.products || data.products.length === 0) return [];

    const ratio = targetGrams / 100;

    return data.products
      .filter((p) => p.product_name && p.nutriments && (p.nutriments["energy-kcal_100g"] || p.nutriments["energy-kcal"]))
      .slice(0, 4)
      .map((p) => {
        const kcal100 = Number(p.nutriments["energy-kcal_100g"] ?? p.nutriments["energy-kcal"] ?? 0);
        const prot100 = Number(p.nutriments["proteins_100g"] ?? 0);
        const carb100 = Number(p.nutriments["carbohydrates_100g"] ?? 0);
        const fat100 = Number(p.nutriments["fat_100g"] ?? 0);
        const brand = p.brands ? ` (${p.brands.split(",")[0].trim()})` : "";

        return {
          name: `${p.product_name}${brand}`,
          portion: `${targetGrams}g`,
          calories: Math.round(kcal100 * ratio),
          protein: Number((prot100 * ratio).toFixed(1)),
          carbs: Number((carb100 * ratio).toFixed(1)),
          fat: Number((fat100 * ratio).toFixed(1)),
          source: "OpenFoodFacts"
        };
      });
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeText(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function smartLocalParse(query) {
  const segments = query
    .split(/\s*(?:,|\+|\bet\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const results = [];

  for (const seg of segments) {
    const gramMatch = seg.match(/(\d+(?:[.,]\d+)?)\s*(g|gr|grammes|ml)\b/i);
    const unitMatch = !gramMatch ? seg.match(/^(\d+(?:[.,]\d+)?)\s+/) : null;

    const cleanedSearch = seg
      .replace(/(\d+(?:[.,]\d+)?)\s*(g|gr|grammes|ml)\b/gi, "")
      .replace(/^(\d+(?:[.,]\d+)?)\s+/, "")
      .replace(/\b(de|du|des|d'|un|une|le|la|les|pot|tranche)\b/gi, " ")
      .replace(/\s+/g, " ")
      .trim();

    const normSearch = normalizeText(cleanedSearch);
    if (!normSearch) continue;

    const matches = LOCAL_FOOD_DB.filter((item) => {
      const normName = normalizeText(item.name);
      return normName.includes(normSearch) || normSearch.split(" ").every((word) => word.length > 2 && normName.includes(word));
    });

    const selectedMatches = segments.length > 1 ? matches.slice(0, 1) : matches.slice(0, 4);

    for (const item of selectedMatches) {
      let grams = item.unitWeight;
      let portionLabel = item.unitLabel;

      if (gramMatch) {
        grams = parseFloat(gramMatch[1].replace(",", "."));
        const unitSuffix = gramMatch[2].toLowerCase() === "ml" ? "ml" : "g";
        portionLabel = `${grams}${unitSuffix}`;
      } else if (unitMatch) {
        const count = parseFloat(unitMatch[1].replace(",", "."));
        grams = item.unitWeight * count;
        portionLabel = `${count} × ${item.unitLabel}`;
      }

      const ratio = grams / 100;
      results.push({
        name: item.name,
        portion: portionLabel,
        calories: Math.round(item.kcal * ratio),
        protein: Number((item.protein * ratio).toFixed(1)),
        carbs: Number((item.carbs * ratio).toFixed(1)),
        fat: Number((item.fat * ratio).toFixed(1)),
        source: "Base Ciqual"
      });
    }
  }

  return results;
}

function renderSearchResults(items, sourceTitle) {
  state.lastSearchResults = items;
  const resultsList = document.getElementById("searchResultsList");
  const titleEl = document.getElementById("searchResultsTitle");
  const addAllBtn = document.getElementById("addAllResultsBtn");

  titleEl.textContent = `${items.length} résultat(s) • ${sourceTitle}`;
  resultsList.innerHTML = "";

  if (items.length > 1) {
    addAllBtn.classList.remove("hidden");
  } else {
    addAllBtn.classList.add("hidden");
  }

  items.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "p-3 sm:p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-emerald-300 transition flex items-center justify-between gap-2.5";
    card.innerHTML = `
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5">
          <p class="font-semibold text-sm text-slate-900 truncate">${escapeHtml(item.name)}</p>
          <span class="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-200/80 text-slate-600">${escapeHtml(item.source)}</span>
        </div>
        <p class="text-xs text-slate-500 mt-0.5">Portion : <strong class="text-slate-700">${escapeHtml(item.portion)}</strong></p>
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-1 text-xs">
          <span class="font-bold text-emerald-700">${item.calories} kcal</span>
          <span class="text-blue-600 font-medium">P : ${item.protein}g</span>
          <span class="text-amber-600 font-medium">G : ${item.carbs}g</span>
          <span class="text-rose-600 font-medium">L : ${item.fat}g</span>
        </div>
      </div>
      <button
        type="button"
        data-result-index="${index}"
        class="add-result-btn shrink-0 px-3 py-2 rounded-lg bg-emerald-600 active:bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
      >
        + Ajouter
      </button>
    `;
    resultsList.appendChild(card);
  });

  document.querySelectorAll(".add-result-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-result-index"));
      const chosen = state.lastSearchResults[idx];
      if (chosen) addFoodToLog(chosen);
    });
  });
}

// =========================================================================
// 5. GESTION DU JOURNAL ALIMENTAIRE
// =========================================================================
function addFoodToLog(foodItem) {
  const category = document.getElementById("mealCategorySelect").value;
  const entries = getEntriesForCurrentDate();

  const newEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    category,
    name: foodItem.name,
    portion: foodItem.portion || "1 portion",
    baseCalories: Number(foodItem.calories) || 0,
    baseProtein: Number(foodItem.protein) || 0,
    baseCarbs: Number(foodItem.carbs) || 0,
    baseFat: Number(foodItem.fat) || 0,
    multiplier: 1
  };

  entries.push(newEntry);
  setEntriesForCurrentDate(entries);
  showToast(`${newEntry.name} (${newEntry.baseCalories} kcal) ajouté !`);
}

function updateEntryMultiplier(id, delta) {
  const entries = getEntriesForCurrentDate();
  const target = entries.find((e) => e.id === id);
  if (!target) return;

  const nextMult = Number((target.multiplier + delta).toFixed(2));
  if (nextMult <= 0) {
    removeEntry(id);
    return;
  }
  target.multiplier = nextMult;
  setEntriesForCurrentDate(entries);
}

function removeEntry(id) {
  const entries = getEntriesForCurrentDate().filter((e) => e.id !== id);
  setEntriesForCurrentDate(entries);
}

// =========================================================================
// 6. RENDU DU TABLEAU DE BORD & JOURNAL
// =========================================================================
function renderDashboard() {
  const entries = getEntriesForCurrentDate();

  let totalKcal = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  entries.forEach((item) => {
    totalKcal += item.baseCalories * item.multiplier;
    totalProtein += item.baseProtein * item.multiplier;
    totalCarbs += item.baseCarbs * item.multiplier;
    totalFat += item.baseFat * item.multiplier;
  });

  totalKcal = Math.round(totalKcal);
  totalProtein = Math.round(totalProtein);
  totalCarbs = Math.round(totalCarbs);
  totalFat = Math.round(totalFat);

  const goal = state.dailyGoal;
  const remaining = goal - totalKcal;
  const pct = goal > 0 ? Math.round((totalKcal / goal) * 100) : 0;

  document.getElementById("headerGoalBadge").textContent = `${goal} kcal`;
  document.getElementById("totalCaloriesDisplay").textContent = String(totalKcal);
  document.getElementById("goalCaloriesSubtext").textContent = `/ ${goal} kcal`;
  document.getElementById("percentCaloriesDisplay").textContent = `${pct}%`;

  const remEl = document.getElementById("remainingCaloriesDisplay");
  if (remaining >= 0) {
    remEl.textContent = `${remaining} kcal`;
    remEl.className = "text-sm sm:text-base font-bold text-emerald-600 mt-0.5";
  } else {
    remEl.textContent = `+${Math.abs(remaining)} kcal`;
    remEl.className = "text-sm sm:text-base font-bold text-rose-600 mt-0.5";
  }

  const circumference = 477.52;
  const clampedRatio = Math.min(1, Math.max(0, totalKcal / goal));
  const offset = circumference - clampedRatio * circumference;
  const ringEl = document.getElementById("calorieRing");
  ringEl.style.strokeDashoffset = String(offset);
  ringEl.setAttribute("stroke", totalKcal > goal ? "#e11d48" : "#10b981");

  const proteinTarget = Math.round((goal * 0.30) / 4);
  const carbsTarget = Math.round((goal * 0.45) / 4);
  const fatTarget = Math.round((goal * 0.25) / 9);

  document.getElementById("proteinValue").textContent = `${totalProtein}g`;
  document.getElementById("proteinGoal").textContent = `${proteinTarget}g`;
  document.getElementById("proteinBar").style.width = `${Math.min(100, (totalProtein / proteinTarget) * 100)}%`;

  document.getElementById("carbsValue").textContent = `${totalCarbs}g`;
  document.getElementById("carbsGoal").textContent = `${carbsTarget}g`;
  document.getElementById("carbsBar").style.width = `${Math.min(100, (totalCarbs / carbsTarget) * 100)}%`;

  document.getElementById("fatValue").textContent = `${totalFat}g`;
  document.getElementById("fatGoal").textContent = `${fatTarget}g`;
  document.getElementById("fatBar").style.width = `${Math.min(100, (totalFat / fatTarget) * 100)}%`;

  const todayBadge = document.getElementById("todayBadge");
  if (state.selectedDate === getTodayISO()) {
    todayBadge.textContent = state.currentUser ? "Compte synchronisé" : "Mode local";
    todayBadge.className = state.currentUser
      ? "text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700"
      : "text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600";
  } else {
    todayBadge.textContent = state.selectedDate;
    todayBadge.className = "text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600";
  }

  renderMealsList(entries);
}

function renderMealsList(entries) {
  const container = document.getElementById("mealsListContainer");
  container.innerHTML = "";

  MEAL_CATEGORIES.forEach((cat) => {
    const catEntries = entries.filter((e) => e.category === cat.id);
    const catKcal = Math.round(
      catEntries.reduce((sum, item) => sum + item.baseCalories * item.multiplier, 0)
    );

    const card = document.createElement("div");
    card.className = "glass-card rounded-2xl overflow-hidden";

    let itemsHtml = "";
    if (catEntries.length === 0) {
      itemsHtml = `
        <div class="px-4 sm:px-5 py-3.5 text-xs text-slate-400 italic">
          Aucun aliment enregistré pour ce repas.
        </div>
      `;
    } else {
      itemsHtml = `<div class="divide-y divide-slate-100">` + catEntries.map((item) => {
        const itemKcal = Math.round(item.baseCalories * item.multiplier);
        const itemP = (item.baseProtein * item.multiplier).toFixed(1);
        const itemC = (item.baseCarbs * item.multiplier).toFixed(1);
        const itemF = (item.baseFat * item.multiplier).toFixed(1);
        const multLabel = item.multiplier !== 1 ? ` ×${item.multiplier}` : "";

        return `
          <div class="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50/80 transition">
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between sm:justify-start gap-2">
                <p class="font-semibold text-sm text-slate-900 truncate">${escapeHtml(item.name)}</p>
                <span class="sm:hidden font-bold text-sm text-emerald-700 shrink-0">${itemKcal} kcal</span>
              </div>
              <p class="text-xs text-slate-500 mt-0.5">
                ${escapeHtml(item.portion)}${multLabel} •
                <span class="text-blue-600">P : ${itemP}g</span> •
                <span class="text-amber-600">G : ${itemC}g</span> •
                <span class="text-rose-600">L : ${itemF}g</span>
              </p>
            </div>

            <div class="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-100">
              <div class="flex items-center bg-slate-100 rounded-lg border border-slate-200/80">
                <button type="button" data-action="dec" data-id="${item.id}" title="Diminuer la portion" class="px-2.5 py-1 text-xs font-bold text-slate-600 active:bg-slate-200">−</button>
                <span class="px-2 text-xs font-semibold text-slate-700">${item.multiplier}x</span>
                <button type="button" data-action="inc" data-id="${item.id}" title="Augmenter la portion" class="px-2.5 py-1 text-xs font-bold text-slate-600 active:bg-slate-200">+</button>
              </div>

              <span class="hidden sm:inline-block w-16 text-right font-bold text-sm text-slate-900">${itemKcal} kcal</span>

              <button type="button" data-action="del" data-id="${item.id}" title="Supprimer" class="p-1.5 text-slate-400 active:text-rose-600 hover:text-rose-600 rounded-lg transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          </div>
        `;
      }).join("") + `</div>`;
    }

    card.innerHTML = `
      <div class="px-4 sm:px-5 py-3 bg-slate-50/90 border-b border-slate-100 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-base">${cat.icon}</span>
          <h3 class="font-bold text-sm text-slate-800">${cat.label}</h3>
        </div>
        <span class="text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">${catKcal} kcal</span>
      </div>
      ${itemsHtml}
    `;

    container.appendChild(card);
  });

  container.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-action");
      const id = btn.getAttribute("data-id");
      if (action === "inc") updateEntryMultiplier(id, 0.5);
      if (action === "dec") updateEntryMultiplier(id, -0.5);
      if (action === "del") removeEntry(id);
    });
  });
}

// =========================================================================
// 7. INITIALISATION DES ÉVÉNEMENTS AU CHARGEMENT
// =========================================================================
document.addEventListener("DOMContentLoaded", async () => {
  const datePicker = document.getElementById("datePicker");
  datePicker.value = state.selectedDate;

  datePicker.addEventListener("change", (e) => {
    if (e.target.value) {
      state.selectedDate = e.target.value;
      renderDashboard();
    }
  });

  document.getElementById("prevDayBtn").addEventListener("click", () => {
    const d = new Date(state.selectedDate);
    d.setDate(d.getDate() - 1);
    state.selectedDate = d.toISOString().split("T")[0];
    datePicker.value = state.selectedDate;
    renderDashboard();
  });

  document.getElementById("nextDayBtn").addEventListener("click", () => {
    const d = new Date(state.selectedDate);
    d.setDate(d.getDate() + 1);
    state.selectedDate = d.toISOString().split("T")[0];
    datePicker.value = state.selectedDate;
    renderDashboard();
  });

  const searchInput = document.getElementById("foodSearchInput");
  const clearBtn = document.getElementById("clearSearchBtn");

  searchInput.addEventListener("input", () => {
    clearBtn.classList.toggle("hidden", !searchInput.value);
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      searchCalories(searchInput.value, false);
    }
  });

  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearBtn.classList.add("hidden");
    searchInput.focus();
  });

  document.getElementById("aiSearchBtn").addEventListener("click", () => {
    searchCalories(searchInput.value, false);
  });

  document.getElementById("offSearchBtn").addEventListener("click", () => {
    searchCalories(searchInput.value, true);
  });

  document.getElementById("closeResultsBtn").addEventListener("click", () => {
    document.getElementById("searchResultsContainer").classList.add("hidden");
  });

  document.getElementById("addAllResultsBtn").addEventListener("click", () => {
    state.lastSearchResults.forEach((item) => addFoodToLog(item));
  });

  document.querySelectorAll(".quick-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      searchInput.value = chip.textContent.trim();
      clearBtn.classList.remove("hidden");
      searchCalories(searchInput.value, false);
    });
  });

  document.getElementById("mobileFocusSearchBtn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => searchInput.focus(), 300);
  });

  document.querySelectorAll(".mobile-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-scroll-target");
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const y = targetEl.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    });
  });

  document.getElementById("toggleManualAddBtn").addEventListener("click", () => {
    const form = document.getElementById("manualAddForm");
    const chevron = document.getElementById("manualChevron");
    form.classList.toggle("hidden");
    chevron.classList.toggle("rotate-180");
  });

  document.getElementById("manualAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    addFoodToLog({
      name: document.getElementById("manualName").value.trim(),
      calories: Number(document.getElementById("manualCalories").value),
      portion: document.getElementById("manualPortion").value.trim() || "1 portion",
      protein: Number(document.getElementById("manualProtein").value) || 0,
      carbs: Number(document.getElementById("manualCarbs").value) || 0,
      fat: Number(document.getElementById("manualFat").value) || 0
    });
    e.target.reset();
  });

  document.getElementById("clearDayBtn").addEventListener("click", () => {
    if (getEntriesForCurrentDate().length === 0) return;
    setEntriesForCurrentDate([]);
    showToast("Journée vidée.", "info");
  });

  // --- Événements Modale Authentification ---
  const authModal = document.getElementById("authModal");
  const tabLoginBtn = document.getElementById("tabLoginBtn");
  const tabRegisterBtn = document.getElementById("tabRegisterBtn");
  const authSubmitBtn = document.getElementById("authSubmitBtn");
  const authErrorMsg = document.getElementById("authErrorMsg");

  document.getElementById("openAuthModalBtn").addEventListener("click", () => {
    authErrorMsg.classList.add("hidden");
    authModal.classList.remove("hidden");
  });

  document.getElementById("closeAuthModalBtn").addEventListener("click", () => {
    authModal.classList.add("hidden");
  });

  tabLoginBtn.addEventListener("click", () => {
    state.authMode = "login";
    tabLoginBtn.className = "flex-1 py-1.5 text-xs font-bold rounded-lg bg-white text-slate-900 shadow-xs transition";
    tabRegisterBtn.className = "flex-1 py-1.5 text-xs font-bold rounded-lg text-slate-500 transition";
    authSubmitBtn.textContent = "Se connecter";
    authErrorMsg.classList.add("hidden");
  });

  tabRegisterBtn.addEventListener("click", () => {
    state.authMode = "register";
    tabRegisterBtn.className = "flex-1 py-1.5 text-xs font-bold rounded-lg bg-white text-slate-900 shadow-xs transition";
    tabLoginBtn.className = "flex-1 py-1.5 text-xs font-bold rounded-lg text-slate-500 transition";
    authSubmitBtn.textContent = "Créer mon compte";
    authErrorMsg.classList.add("hidden");
  });

  document.getElementById("authForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!supabaseClient) {
      authErrorMsg.textContent = "Configure SUPABASE_URL et SUPABASE_KEY dans app.js.";
      authErrorMsg.classList.remove("hidden");
      return;
    }

    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    authErrorMsg.classList.add("hidden");
    authSubmitBtn.disabled = true;

    try {
      const { data, error } =
        state.authMode === "register"
          ? await supabaseClient.auth.signUp({ email, password })
          : await supabaseClient.auth.signInWithPassword({ email, password });

      if (error) throw error;

      if (data.user) {
        await syncUserAccount(data.user);
        authModal.classList.add("hidden");
        e.target.reset();
        showToast(state.authMode === "register" ? "Compte créé et connecté !" : "Bienvenue !");
      }
    } catch (err) {
      authErrorMsg.textContent = err.message || "Erreur d'authentification.";
      authErrorMsg.classList.remove("hidden");
    } finally {
      authSubmitBtn.disabled = false;
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    if (supabaseClient) await supabaseClient.auth.signOut();
    state.currentUser = null;
    state.logsByDate = {};
    localStorage.removeItem("caloritrack_logs");
    authModal.classList.add("hidden");
    updateAuthUI();
    showToast("Déconnecté.", "info");
  });

  // --- Événements Modale Objectif ---
  const goalModal = document.getElementById("goalModal");
  const customGoalInput = document.getElementById("customGoalInput");
  const customApiKeyInput = document.getElementById("customApiKeyInput");

  document.getElementById("openGoalModalBtn").addEventListener("click", () => {
    customGoalInput.value = state.dailyGoal;
    customApiKeyInput.value = state.customApiKey;
    goalModal.classList.remove("hidden");
  });

  document.getElementById("closeGoalModalBtn").addEventListener("click", () => {
    goalModal.classList.add("hidden");
  });

  document.getElementById("applyCalculatedGoalBtn").addEventListener("click", () => {
    const gender = document.getElementById("calcGender").value;
    const age = Number(document.getElementById("calcAge").value) || 28;
    const weight = Number(document.getElementById("calcWeight").value) || 70;
    const height = Number(document.getElementById("calcHeight").value) || 175;
    const activity = Number(document.getElementById("calcActivity").value) || 1.55;
    const objective = Number(document.getElementById("calcObjective").value) || 0;

    const bmr = gender === "male"
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

    const tdee = Math.round((bmr * activity + objective) / 10) * 10;
    customGoalInput.value = Math.max(1000, tdee);
    showToast(`Besoins estimés : ${customGoalInput.value} kcal/jour`, "info");
  });

  document.getElementById("saveGoalBtn").addEventListener("click", async () => {
    const newGoal = Number(customGoalInput.value);
    if (newGoal >= 800 && newGoal <= 10000) {
      state.dailyGoal = newGoal;
    }
    state.customApiKey = customApiKeyInput.value.trim();
    await saveState();
    renderDashboard();
    goalModal.classList.add("hidden");
    showToast("Paramètres enregistrés !");
  });

  // Vérification de la session existante au chargement
  if (supabaseClient) {
    const { data } = await supabaseClient.auth.getSession();
    if (data?.session?.user) {
      await syncUserAccount(data.session.user);
    } else {
      updateAuthUI();
    }
  } else {
    renderDashboard();
  }
});