const SUPABASE_URL = "https://undwegbadfxvucrjkmfm.supabase.co";
const SUPABASE_KEY = "BU_YERGA_SB_PUBLISHABLE_KALITNI_QOYING";

// Telegram Mini App
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

// ---------- Yordamchi funksiyalar ----------
const $ = (id) => document.getElementById(id);
const on = (el, event, handler) => el?.addEventListener(event, handler);

const toastEl = $("toast");
let toastTimer;

function toast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3000);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Kutubxona yuklanmadi"));
    document.head.appendChild(script);
  });
}

let db;
let currentUser;
let savedIds = new Set();

// ---------- Sahifalarni almashtirish ----------
function showPage(pageId) {
  const isProfile = pageId === "profilePage";

  document.querySelectorAll("main > *").forEach((section) => {
    // Filtr paneli faqat tugma orqali ochiladi
    if (section.id === "filterPanel") return;

    if (section.id === "profilePage") {
      section.hidden = !isProfile;
    } else {
      section.hidden = isProfile;
    }
  });

  if (isProfile) $("filterPanel") && ($("filterPanel").hidden = true);

  document
    .querySelectorAll(".bottom-nav button")
    .forEach((btn) => btn.classList.remove("active"));

  if (isProfile) {
    $("profileTab")?.classList.add("active");
  } else {
    document.querySelector(".bottom-nav button")?.classList.add("active");
  }
}

on($("profileTab"), "click", () => showPage("profilePage"));
on(document.querySelector(".bottom-nav button"), "click", () => showPage("home"));

on($("editProfile"), "click", () => {
  toast("Profilni tahrirlash bo‘limi tayyorlanmoqda.");
});

document.querySelectorAll(".profile-menu button").forEach((button) => {
  on(button, "click", () => {
    toast(button.textContent.trim() + " bo‘limi tanlandi.");
  });
});

// ---------- Ma'lumotlarni yuklash ----------
async function loadFavorites() {
  const { data, error } = await db
    .from("favorites")
    .select("profile_id")
    .eq("user_id", currentUser.id);

  if (error) throw error;
  savedIds = new Set((data || []).map((item) => item.profile_id));
}

async function loadProfiles() {
  const container = $("profiles");
  if (!container) return;

  const { data, error } = await db
    .from("profiles")
    .select("id, display_name, age, city, bio")
    .eq("is_active", true)
    .neq("id", currentUser.id);

  if (error) throw error;

  container.innerHTML = "";

  if (!data || data.length === 0) {
    container.textContent = "Hozircha nomzodlar topilmadi.";
    return;
  }

  data.forEach((profile) => {
    const card = document.createElement("article");
    card.className = "profile-card";
    card.dataset.age = profile.age || "";
    card.dataset.city = profile.city || "";

    const avatar = document.createElement("div");
    avatar.className = "avatar avatar-one";
    avatar.innerHTML = "<span>♡</span><small>Rasm maxfiy</small>";

    const info = document.createElement("div");
    info.className = "profile-info";

    const title = document.createElement("h3");
    title.textContent = profile.display_name || "Nomzod";

    const details = document.createElement("p");
    details.textContent = `${profile.age || "?"} yosh · ${
      profile.city || "Hudud ko‘rsatilmagan"
    }`;

    const bio = document.createElement("p");
    bio.className = "traits";
    bio.textContent = profile.bio || "Ma’lumot kiritilmagan";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const save = document.createElement("button");
    save.className = "outline-btn save-btn";
    save.textContent = savedIds.has(profile.id) ? "♥ Saqlandi" : "♡ Saqlash";
    save.addEventListener("click", () => toggleFavorite(profile.id, save));

    const photo = document.createElement("button");
    photo.className = "dark-btn photo-btn";
    photo.textContent = "Rasmga ruxsat";
    photo.addEventListener("click", () => requestPhoto(profile.id));

    actions.append(save, photo);
    info.append(title, details, bio, actions);
    card.append(avatar, info);
    container.appendChild(card);
  });
}

// ---------- Amallar ----------
async function toggleFavorite(profileId, button) {
  if (!db || !currentUser) {
    toast("Avval bazaga ulanish kerak.");
    return;
  }

  const exists = savedIds.has(profileId);
  button.disabled = true;

  try {
    const result = exists
      ? await db
          .from("favorites")
          .delete()
          .eq("user_id", currentUser.id)
          .eq("profile_id", profileId)
      : await db
          .from("favorites")
          .insert({ user_id: currentUser.id, profile_id: profileId });

    if (result.error) throw result.error;

    if (exists) {
      savedIds.delete(profileId);
      button.textContent = "♡ Saqlash";
    } else {
      savedIds.add(profileId);
      button.textContent = "♥ Saqlandi";
    }

    toast(exists ? "Saqlanganlardan olib tashlandi" : "Profil saqlandi");
  } catch (error) {
    toast("Saqlashda xato: " + error.message);
  } finally {
    button.disabled = false;
  }
}

async function requestPhoto(profileId) {
  if (!db || !currentUser) {
    toast("Avval bazaga ulanish kerak.");
    return;
  }

  try {
    const { error } = await db.from("photo_requests").insert({
      requester_id: currentUser.id,
      owner_id: profileId,
      status: "pending",
    });

    if (error) throw error;
    toast("Rasmga ruxsat so‘rovi yuborildi!");
  } catch (error) {
    toast("So‘rov yuborilmadi: " + error.message);
  }
}

// ---------- Filtr ----------
on($("filterBtn"), "click", () => {
  const panel = $("filterPanel");
  if (panel) panel.hidden = !panel.hidden;
});

on($("applyFilter"), "click", () => {
  const age = $("ageFilter")?.value || "all";
  const city = $("cityFilter")?.value || "all";

  document.querySelectorAll(".profile-card").forEach((card) => {
    const a = Number(card.dataset.age);
    let ageOk = true;

    if (age !== "all") {
      const [lo, hi] = age.split("-").map(Number);
      ageOk = a >= lo && a <= hi;
    }

    const cityOk = city === "all" || card.dataset.city === city;
    card.style.display = ageOk && cityOk ? "" : "none";
  });

  if ($("filterPanel")) $("filterPanel").hidden = true;
  toast("Filtr qo‘llandi");
});

// ---------- Boshqa tugmalar ----------
on(document.querySelector('[data-plan="premium"]'), "click", () => {
  toast("Premium 120 000 so‘m. To‘lov hali ulanmagan.");
});

on($("messagesTab"), "click", () => {
  toast("Xabarlar bo‘limi hali ulanmagan.");
});

on($("savedTab"), "click", () => {
  toast("Saqlangan profillar bo‘limi tayyorlanmoqda.");
});

on($("notifications"), "click", () => {
  toast("Hozircha yangi bildirishnomalar yo‘q.");
});

// ---------- Ishga tushirish ----------
async function startApp() {
  showPage("home");

  if (SUPABASE_KEY.includes("BU_YERGA")) {
    toast("Supabase Publishable kalitini kiriting.");
    return;
  }

  try {
    await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");

    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    const { data: sessionData } = await db.auth.getSession();

    if (sessionData?.session) {
      currentUser = sessionData.session.user;
    } else {
      const { data, error } = await db.auth.signInAnonymously();
      if (error) throw error;
      currentUser = data.user;
    }

    if (!currentUser) throw new Error("Akkaunt yaratilmadi.");

    await loadFavorites();
    await loadProfiles();

    toast("Visol bazaga ulandi!");
  } catch (error) {
    console.error(error);
    toast("Ulanishda xato: " + error.message);
  }
}

// DOM tayyor bo'lgach ishga tushirish
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startApp);
} else {
  startApp();
}
