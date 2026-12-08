
const SUPABASE_URL = "https://undwegbadfxvucrjkmfm.supabase.co";
const SUPABASE_KEY = "BU_YERGA_SB_PUBLISHABLE_KALITNI_QOYING";

// Telegram Mini App
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

// Xabar chiqarish
const toastEl = document.getElementById("toast");
let toastTimer;

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 3000);
}

// Supabase kutubxonasini yuklash
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

let db;
let currentUser;
let savedIds = new Set();

// SAHIFALAR ALMASHTIRISH
function showPage(pageId) {
  const profilePage = document.getElementById("profilePage");

  document.querySelectorAll("main > *").forEach(section => {
    if (section === profilePage) {
      section.hidden = pageId !== "profilePage";
    } else {
      section.hidden = pageId === "profilePage";
    }
  });

  document.querySelectorAll(".bottom-nav button").forEach(btn => {
    btn.classList.remove("active");
  });

  if (pageId === "profilePage") {
    document.getElementById("profileTab").classList.add("active");
  } else {
    document.querySelector(".bottom-nav button").classList.add("active");
  }
}

// PROFIL TUGMASI
document.getElementById("profileTab").addEventListener("click", () => {
  showPage("profilePage");
});

// BOSH SAHIFA TUGMASI
document.querySelector(".bottom-nav button").addEventListener("click", () => {
  showPage("home");
});

// PROFILNI TAHRIRLASH
document.getElementById("editProfile")?.addEventListener("click", () => {
  toast("Profilni tahrirlash bo‘limi tayyorlanmoqda.");
});

// PROFIL BO‘LIMIDAGI TUGMALAR
document.querySelectorAll(".profile-menu button").forEach(button => {
  button.addEventListener("click", () => {
    toast(button.textContent.trim() + " bo‘limi tanlandi.");
  });
});

// FAVORITLARNI YUKLASH
async function loadFavorites() {
  const { data, error } = await db
    .from("favorites")
    .select("profile_id")
    .eq("user_id", currentUser.id);

  if (error) throw error;

  savedIds = new Set(data.map(item => item.profile_id));
}

// NOMZODLARNI YUKLASH
async function loadProfiles() {
  const container = document.getElementById("profiles");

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

  data.forEach(profile => {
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
    details.textContent =
      `${profile.age || "?"} yosh · ${profile.city || "Hudud ko‘rsatilmagan"}`;

    const bio = document.createElement("p");
    bio.className = "traits";
    bio.textContent = profile.bio || "Ma’lumot kiritilmagan";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const save = document.createElement("button");
    save.className = "outline-btn save-btn";
    save.textContent = savedIds.has(profile.id)
      ? "♥ Saqlandi"
      : "♡ Saqlash";

    save.addEventListener("click", () => {
      toggleFavorite(profile.id, save);
    });

    const photo = document.createElement("button");
    photo.className = "dark-btn photo-btn";
    photo.textContent = "Rasmga ruxsat";

    photo.addEventListener("click", () => {
      requestPhoto(profile.id);
    });

    actions.append(save, photo);
    info.append(title, details, bio, actions);
    card.append(avatar, info);
    container.appendChild(card);
  });
}

// PROFILNI SAQLASH
async function toggleFavorite(profileId, button) {
  const exists = savedIds.has(profileId);
  let result;

  if (exists) {
    result = await db
      .from("favorites")
      .delete()
      .eq("user_id", currentUser.id)
      .eq("profile_id", profileId);
  } else {
    result = await db
      .from("favorites")
      .insert({
        user_id: currentUser.id,
        profile_id: profileId
      });
  }

  if (result.error) {
    toast("Saqlashda xato: " + result.error.message);
    return;
  }

  if (exists) {
    savedIds.delete(profileId);
    button.textContent = "♡ Saqlash";
  } else {
    savedIds.add(profileId);
    button.textContent = "♥ Saqlandi";
  }

  toast(exists ? "Saqlanganlardan olib tashlandi" : "Profil saqlandi");
}

// RASMGA RUXSAT SO‘RASH
async function requestPhoto(profileId) {
  const { error } = await db
    .from("photo_requests")
    .insert({
      requester_id: currentUser.id,
      owner_id: profileId,
      status: "pending"
    });

  if (error) {
    toast("So‘rov yuborilmadi: " + error.message);
    return;
  }

  toast("Rasmga ruxsat so‘rovi yuborildi!");
}

// FILTR
document.getElementById("filterBtn").addEventListener("click", () => {
  const panel = document.getElementById("filterPanel");
  panel.hidden = !panel.hidden;
});

document.getElementById("applyFilter").addEventListener("click", () => {
  const age = document.getElementById("ageFilter").value;
  const city = document.getElementById("cityFilter").value;

  document.querySelectorAll(".profile-card").forEach(card => {
    const a = Number(card.dataset.age);
    let ageOk = true;

    if (age !== "all") {
      const [lo, hi] = age.split("-").map(Number);
      ageOk = a >= lo && a <= hi;
    }

    const cityOk = city === "all" || card.dataset.city === city;
    card.style.display = ageOk && cityOk ? "" : "none";
  });

  document.getElementById("filterPanel").hidden = true;
  toast("Filtr qo‘llandi");
});

// PREMIUM
document.querySelector('[data-plan="premium"]')
  .addEventListener("click", () => {
    toast("Premium 120 000 so‘m. To‘lov hali ulanmagan.");
  });

// XABARLAR
document.getElementById("messagesTab").addEventListener("click", () => {
  toast("Xabarlar bo‘limi hali ulanmagan.");
});

// SAQLANGANLAR
document.getElementById("savedTab").addEventListener("click", () => {
  toast("Saqlangan profillar bo‘limi tayyorlanmoqda.");
});

// BILDIRISHNOMALAR
document.getElementById("notifications").addEventListener("click", () => {
  toast("Hozircha yangi bildirishnomalar yo‘q.");
});

// ILOVANI ISHGA TUSHIRISH
async function startApp() {
  showPage("home");

  if (SUPABASE_KEY.includes("BU_YERGA")) {
    toast("Supabase Publishable kalitini kiriting.");
    return;
  }

  try {
    await loadScript(
      "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"
    );

    db = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_KEY
    );

    let { data: sessionData } = await db.auth.getSession();

    if (!sessionData.session) {
      const { data, error } = await db.auth.signInAnonymously();

      if (error) throw error;
      currentUser = data.user;
    } else {
      currentUser = sessionData.session.user;
    }

    if (!currentUser) {
      throw new Error("Akkaunt yaratilmadi.");
    }

    await loadFavorites();
    await loadProfiles();

    toast("Visol bazaga ulandi!");
  } catch (error) {
    console.error(error);
    toast("Ulanishda xato: " + error.message);
  }
}

startApp();
