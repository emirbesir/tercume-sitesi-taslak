// Firma bilgileri tek yerden: yalnızca bu nesneyi düzenleyin.
const SITE = {
  brand: "Gelişim Tercüme",
  person: "Alp Erdoğan RODOPLU",
  phoneDisplay: "0551 242 14 94",
  phoneTel: "+905512421494",
  whatsapp: "905512421494",
  email: "",
  address: "Şirinevler Mah., Meriç Sk., Toyak İş Merkezi, Kat: 4 İç Kapı No: 407, Bahçelievler, İstanbul",
};

(() => {
  const root = document.documentElement;
  root.classList.add("js");

  const all = (sel) => document.querySelectorAll(sel);

  function fillSite() {
    all("[data-brand]").forEach((el) => (el.textContent = SITE.brand));
    all("[data-person]").forEach((el) => (el.textContent = SITE.person));
    all("[data-phone]").forEach((el) => (el.textContent = SITE.phoneDisplay));
    all("a[data-tel]").forEach((el) => (el.href = "tel:" + SITE.phoneTel));

    const wa = "https://wa.me/" + SITE.whatsapp;
    all("a[data-wa]").forEach((el) => {
      el.href = wa;
      el.target = "_blank";
      el.rel = "noopener";
    });
    all("a[data-wa-service]").forEach((el) => {
      const service = el.closest("[data-service]")?.dataset.service ?? "";
      const text = "Merhaba, " + service + " hakkında bilgi almak istiyorum.";
      el.href = wa + "?text=" + encodeURIComponent(text);
      el.target = "_blank";
      el.rel = "noopener";
    });

    // E-posta verilmediyse kart gizlenir.
    all("[data-email-card]").forEach((el) => (el.hidden = !SITE.email));
    all("[data-email]").forEach((el) => {
      el.textContent = SITE.email;
      if (el.tagName === "A") el.href = "mailto:" + SITE.email;
    });
    all("[data-address]").forEach((el) => (el.textContent = SITE.address));
  }

  function setupMenu() {
    const burger = document.querySelector(".burger");
    const menu = document.getElementById("menu");
    if (!burger || !menu) return;

    const setOpen = (open) => {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
      menu.classList.toggle("is-open", open);
    };

    burger.addEventListener("click", () => setOpen(burger.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        burger.focus();
      }
    });
    window.matchMedia("(min-width: 821px)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });
  }

  function setupScrollShadow() {
    const bar = document.querySelector(".topbar");
    if (!bar) return;
    const update = () => bar.classList.toggle("is-scrolled", window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  try {
    fillSite();
    setupMenu();
    setupScrollShadow();
  } catch (err) {
    console.error(err);
  }
})();
