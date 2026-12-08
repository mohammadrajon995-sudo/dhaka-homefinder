(() => {
  const areaCenters = {
    "": { center: [23.7808, 90.4074], zoom: 11 },
    "Mirpur": { center: [23.8067, 90.3687], zoom: 13 },
    "Uttara": { center: [23.8759, 90.3795], zoom: 13 },
    "Mohammadpur": { center: [23.7662, 90.3586], zoom: 13 },
    "Dhanmondi": { center: [23.7465, 90.3760], zoom: 14 },
    "Bashundhara": { center: [23.8151, 90.4255], zoom: 14 },
    "Gulshan": { center: [23.7925, 90.4078], zoom: 14 },
    "Banani": { center: [23.7937, 90.4066], zoom: 14 },
    "Badda": { center: [23.7806, 90.4267], zoom: 14 },
    "Rampura": { center: [23.7622, 90.4204], zoom: 14 },
    "Motijheel": { center: [23.7330, 90.4172], zoom: 14 },
    "Jatrabari": { center: [23.7104, 90.4350], zoom: 14 },
    "Old Dhaka": { center: [23.7104, 90.4025], zoom: 14 }
  };

  const map = L.map("map", { scrollWheelZoom: false, zoomControl: true }).setView(areaCenters[""].center, areaCenters[""].zoom);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  }).addTo(map);

  const areaSelect = document.getElementById("areaSelect");
  const areaTitle = document.getElementById("mapAreaTitle");
  const areaText = document.getElementById("mapAreaText");
  const toast = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function focusArea(area) {
    const target = areaCenters[area] || areaCenters[""];
    map.flyTo(target.center, target.zoom, { duration: 1.1 });
    areaSelect.value = area;
    areaTitle.textContent = area ? area + ", Dhaka" : "Explore Dhaka";
    areaText.textContent = area ? "Map focused on " + area : "Select an area to focus the map";
    document.querySelectorAll(".area-chip").forEach(button => {
      button.classList.toggle("active", button.dataset.area === area);
    });
  }

  areaSelect.addEventListener("change", () => focusArea(areaSelect.value));
  document.getElementById("areaChips").addEventListener("click", event => {
    const button = event.target.closest("[data-area]");
    if (button) focusArea(button.dataset.area);
  });

  document.getElementById("searchForm").addEventListener("submit", event => {
    event.preventDefault();
    const query = document.getElementById("serviceSearch").value.trim();
    const area = areaSelect.value;
    if (!query && !area) {
      showToast("Choose a service or area to start exploring.");
      return;
    }
    if (area) focusArea(area);
    const message = query
      ? "We're preparing provider listings for “" + query + "”. No providers have been published yet."
      : "The map is focused on " + area + ". Provider listings are coming soon.";
    showToast(message);
    document.getElementById("explore").scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll(".category-card").forEach(card => {
    card.addEventListener("click", () => {
      document.getElementById("serviceSearch").value = card.dataset.category;
      showToast("Selected: " + card.dataset.category + ". Provider listings are coming soon.");
      document.getElementById("explore").scrollIntoView({ behavior: "smooth" });
    });
  });

  const translations = {
    en: {
      title: "বাংলা",
      htmlLang: "en",
      placeholder: "AC repair, electrician, plumber...",
      nav: ["Explore", "Categories", "How it works", "About"],
      cta: "List your business"
    },
    bn: {
      title: "English",
      htmlLang: "bn",
      placeholder: "এসি মেরামত, ইলেকট্রিশিয়ান, প্লাম্বার...",
      nav: ["এক্সপ্লোর", "ক্যাটাগরি", "যেভাবে কাজ করে", "আমাদের সম্পর্কে"],
      cta: "ব্যবসা যুক্ত করুন"
    }
  };
  let language = "en";
  document.getElementById("languageToggle").addEventListener("click", () => {
    language = language === "en" ? "bn" : "en";
    document.documentElement.lang = translations[language].htmlLang;
    document.getElementById("languageToggle").textContent = translations[language].title;
    document.querySelectorAll("[data-en][data-bn]").forEach(element => {
      element.innerHTML = element.dataset[language];
    });
    const input = document.getElementById("serviceSearch");
    input.placeholder = translations[language].placeholder;
    document.querySelectorAll(".desktop-nav a").forEach((link, index) => {
      link.textContent = translations[language].nav[index];
    });
    const cta = document.querySelector(".header-cta");
    if (cta) cta.innerHTML = translations[language].cta + " <span>↗</span>";
    const searchLabel = document.querySelector(".search-button span:first-child");
    if (searchLabel) searchLabel.textContent = language === "bn" ? "সার্ভিস খুঁজুন" : "Explore services";
  });

  document.getElementById("registerInterest").addEventListener("click", () => {\n    showToast("Provider registration is coming soon. Contact details will be added after setup.");\n  });\n\n  document.getElementById("mobileMenu").addEventListener("click", () => {
    const nav = document.querySelector(".desktop-nav");
    nav.classList.toggle("open");
  });
  document.querySelectorAll(".desktop-nav a").forEach(link => {
    link.addEventListener("click", () => document.querySelector(".desktop-nav").classList.remove("open"));
  });
  window.addEventListener("load", () => setTimeout(() => map.invalidateSize(), 250));
})();