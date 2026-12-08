(() => {
  "use strict";

  const providers = Array.isArray(window.DHAKA_HOMEFINDER_PROVIDERS)
    ? window.DHAKA_HOMEFINDER_PROVIDERS : [];

  const areaCenters = {
    "": { center: [23.7808, 90.4074], zoom: 11 },
    "Mirpur": { center: [23.8067, 90.3687], zoom: 13 },
    "Shewrapara": { center: [23.7938, 90.3656], zoom: 14 },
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
    "Old Dhaka": { center: [23.7104, 90.4025], zoom: 14 },
    "Tejgaon": { center: [23.7575, 90.3990], zoom: 14 },
    "Agargaon": { center: [23.7770, 90.3790], zoom: 14 },
    "New Elephant Road": { center: [23.7395, 90.3840], zoom: 15 },
    "Railway Market": { center: [23.7600, 90.3900], zoom: 14 }
  };

  const mapAliases = {
    "Shewrapara": "Mirpur",
    "Agargaon": "Agargaon",
    "New Elephant Road": "Dhanmondi",
    "Railway Market": "Tejgaon"
  };

  const $ = (id) => document.getElementById(id);
  const toast = $("toast");
  let toastTimer;
  let map = null;
  let markerLayer = null;
  let mapBoundsMode = false;
  let currentResults = providers.slice();

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
  }

  function getAreaCenter(area) {
    const direct = areaCenters[area];
    if (direct) return direct;
    const alias = mapAliases[area];
    return areaCenters[alias] || areaCenters[""];
  }

  function initMap() {
    const mapElement = $("map");
    if (!mapElement) return;
    if (!window.L) {
      mapElement.innerHTML = '<div class="empty-results"><strong>Map library could not load</strong>Please check your internet connection and reload this page.</div>';
      return;
    }
    try {
      map = L.map("map", { scrollWheelZoom: false, zoomControl: true })
        .setView(areaCenters[""].center, areaCenters[""].zoom);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(map);
      markerLayer = L.layerGroup().addTo(map);
      map.on("moveend", () => {
        if (mapBoundsMode) filterProviders();
      });
      window.addEventListener("load", () => setTimeout(() => map.invalidateSize(), 250));
    } catch (error) {
      console.error("Map initialization failed:", error);
      mapElement.innerHTML = '<div class="empty-results"><strong>Map could not be initialized</strong>Please reload the page. If the problem continues, report it to Dhaka HomeFinder.</div>';
    }
  }

  function focusArea(area) {
    const target = getAreaCenter(area);
    if (map) map.flyTo(target.center, target.zoom, { duration: 0.8 });
    const select = $("areaSelect");
    if (select) select.value = area;
    const title = $("mapAreaTitle");
    const detail = $("mapAreaText");
    if (title) title.textContent = area ? area + ", Dhaka" : "Explore Dhaka";
    if (detail) detail.textContent = area ? "Map focused on " + area : "Explore service leads across Dhaka";
    document.querySelectorAll(".area-chip").forEach((button) => {
      button.classList.toggle("active", button.dataset.area === area);
    });
  }

  function providerMatchesArea(provider, selectedArea) {
    if (!selectedArea) return true;
    const target = selectedArea.toLowerCase();
    return String(provider.area || "").toLowerCase().includes(target)
      || String(provider.mapArea || "").toLowerCase() === target
      || (mapAliases[selectedArea] && String(provider.mapArea || "").toLowerCase() === mapAliases[selectedArea].toLowerCase());
  }

  function filterProviders() {
    const query = ($("serviceSearch")?.value || "").trim().toLowerCase();
    const area = $("areaSelect")?.value || "";
    const category = $("categoryFilter")?.value || "";

    let list = providers.filter((provider) => {
      const searchable = [
        provider.name, provider.category, provider.area, provider.address,
        ...(provider.services || []), ...(provider.aliases || [])
      ].join(" ").toLowerCase();
      const queryTokens = query.split(/\\s+/).filter((token) => token && !["near", "nearby", "in", "at", "around", "service", "services"].includes(token));
      const queryMatch = !queryTokens.length || queryTokens.every((token) => searchable.includes(token));
      const areaMatch = providerMatchesArea(provider, area);
      const categoryMatch = !category || provider.category === category;
      return queryMatch && areaMatch && categoryMatch;
    });

    if (mapBoundsMode && map) {
      const bounds = map.getBounds();
      list = list.filter((provider) => {
        const center = areaCenters[provider.mapArea] || areaCenters[""];
        return bounds.contains(center.center);
      });
    }
    currentResults = list;
    renderProviderCards(list);
    renderMapMarkers(list);
    return list;
  }

  function createProviderCard(provider) {
    const phone = String(provider.phone || "").replace(/[^+\d]/g, "");
    const mapUrl = "https://www.google.com/maps/search/?api=1&query="
      + encodeURIComponent((provider.name || "") + " " + (provider.address || ""));
    const website = provider.website
      ? '<a class="provider-action" href="' + escapeHtml(provider.website) + '" target="_blank" rel="noopener noreferrer">Website ↗</a>'
      : "";
    const source = provider.sourceUrl
      ? '<a class="provider-action" href="' + escapeHtml(provider.sourceUrl) + '" target="_blank" rel="noopener noreferrer">Source ↗</a>'
      : "";
    return '<article class="provider-card">'
      + '<div class="provider-card-top"><span class="provider-category">' + escapeHtml(provider.category) + '</span>'
      + '<span class="provider-status">Not Verified</span></div>'
      + '<h3>' + escapeHtml(provider.name) + '</h3>'
      + '<p class="provider-services">' + escapeHtml((provider.services || []).join(" · ")) + '</p>'
      + '<div class="provider-detail"><span class="detail-icon">⌖</span><span>' + escapeHtml(provider.address) + '</span></div>'
      + '<div class="provider-detail"><span class="detail-icon">☎</span><span>' + escapeHtml(provider.phone || "Phone not published") + '</span></div>'
      + '<p class="provider-note">' + escapeHtml(provider.note || "Public listing; not independently verified.") + '</p>'
      + '<div class="provider-actions">'
      + (phone ? '<a class="provider-action primary" href="tel:' + escapeHtml(phone) + '">Call business</a>' : '<span class="provider-action disabled">No phone</span>')
      + '<a class="provider-action" href="' + mapUrl + '" target="_blank" rel="noopener noreferrer">Find on map ↗</a>'
      + website + source
      + '</div></article>';
  }

  function renderProviderCards(list) {
    const container = $("providerResults");
    const count = $("resultCount");
    if (!container || !count) return;
    count.textContent = list.length + " public listing" + (list.length === 1 ? "" : "s") + " found";
    if (!list.length) {
      container.innerHTML = '<div class="empty-results"><strong>No matching public listing found</strong>Try another service name, remove one filter, or choose a different Dhaka area. A missing result does not mean the service is unavailable.</div>';
      return;
    }
    container.innerHTML = list.map(createProviderCard).join("");
  }

  function renderMapMarkers(list) {
    if (!map || !markerLayer) return;
    markerLayer.clearLayers();
    const groups = new Map();
    list.forEach((provider) => {
      const area = provider.mapArea || "";
      if (!areaCenters[area]) return;
      if (!groups.has(area)) groups.set(area, []);
      groups.get(area).push(provider);
    });
    groups.forEach((items, area) => {
      const center = areaCenters[area].center;
      const icon = L.divIcon({
        className: "",
        html: '<div class="lead-cluster">' + items.length + '</div>',
        iconSize: [34, 34],
        iconAnchor: [17, 17]
      });
      const names = items.map((item) => escapeHtml(item.name)).join("<br>");
      const popup = '<div class="map-popup-title">' + escapeHtml(area) + ' · ' + items.length + ' listing(s)</div>'
        + '<div class="map-popup-copy">' + names
        + '<br><br>Approximate neighbourhood area only. This is not an exact business pin.</div>';
      L.marker(center, { icon }).bindPopup(popup).addTo(markerLayer);
    });
  }

  function runSearch(options = {}) {
    mapBoundsMode = false;
    const list = filterProviders();
    if (options.focusMap && $("explore")) $("explore").scrollIntoView({ behavior: "smooth" });
    if (options.focusResults && $("directory")) $("directory").scrollIntoView({ behavior: "smooth" });
    if (!list.length) showToast("No public listing matches those filters yet. Try another service or area.");
  }

  if (window.L) initMap();
  else {
    const leafletScript = document.querySelector('script[src*="leaflet.js"]');
    if (leafletScript) leafletScript.addEventListener("load", initMap, { once: true });
    else initMap();
  }

  const areaSelect = $("areaSelect");
  if (areaSelect) areaSelect.addEventListener("change", () => {
    mapBoundsMode = false;
    focusArea(areaSelect.value);
    filterProviders();
  });

  const areaChips = $("areaChips");
  if (areaChips) areaChips.addEventListener("click", (event) => {
    const button = event.target.closest("[data-area]");
    if (!button) return;
    mapBoundsMode = false;
    focusArea(button.dataset.area);
    filterProviders();
  });

  const searchForm = $("searchForm");
  if (searchForm) searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    runSearch({ focusResults: true });
  });

  const categoryFilter = $("categoryFilter");
  if (categoryFilter) categoryFilter.addEventListener("change", () => runSearch());

  document.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("click", () => {
      const input = $("serviceSearch");
      if (input) input.value = card.dataset.category || "";
      runSearch({ focusResults: true });
    });
  });

  document.querySelectorAll(".view-button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".view-button").forEach((item) => item.classList.toggle("active", item === button));
      if (button.dataset.view === "map") {
        if ($("explore")) $("explore").scrollIntoView({ behavior: "smooth" });
        if (map) setTimeout(() => map.invalidateSize(), 350);
      } else if ($("directory")) {
        $("directory").scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  const searchMapArea = $("searchMapArea");
  if (searchMapArea) searchMapArea.addEventListener("click", () => {
    if (!map) {
      showToast("Map is not available. Please reload the page.");
      return;
    }
    mapBoundsMode = true;
    const list = filterProviders();
    if ($("directory")) $("directory").scrollIntoView({ behavior: "smooth" });
    showToast(list.length + " listing(s) in the visible map area.");
  });

  const translations = {
    en: {
      title: "বাংলা", htmlLang: "en",
      placeholder: "AC repair, electrician, plumber...",
      nav: ["Explore", "Categories", "How it works", "About"],
      cta: "List your business"
    },
    bn: {
      title: "English", htmlLang: "bn",
      placeholder: "এসি মেরামত, ইলেকট্রিশিয়ান, প্লাম্বার...",
      nav: ["এক্সপ্লোর", "ক্যাটাগরি", "যেভাবে কাজ করে", "আমাদের সম্পর্কে"],
      cta: "ব্যবসা যুক্ত করুন"
    }
  };
  let language = "en";
  const languageToggle = $("languageToggle");
  if (languageToggle) languageToggle.addEventListener("click", () => {
    language = language === "en" ? "bn" : "en";
    document.documentElement.lang = translations[language].htmlLang;
    languageToggle.textContent = translations[language].title;
    document.querySelectorAll("[data-en][data-bn]").forEach((element) => {
      element.innerHTML = element.dataset[language];
    });
    const input = $("serviceSearch");
    if (input) input.placeholder = translations[language].placeholder;
    document.querySelectorAll(".desktop-nav a").forEach((link, index) => {
      link.textContent = translations[language].nav[index] || link.textContent;
    });
    const cta = document.querySelector(".header-cta");
    if (cta) cta.innerHTML = translations[language].cta + " <span>↗</span>";
    const searchLabel = document.querySelector(".search-button span:first-child");
    if (searchLabel) searchLabel.textContent = language === "bn" ? "সার্ভিস খুঁজুন" : "Explore services";
  });

  const registerInterest = $("registerInterest");
  if (registerInterest) registerInterest.addEventListener("click", () => {
    showToast("Provider registration form is being prepared. No information has been submitted.");
  });

  const mobileMenu = $("mobileMenu");
  if (mobileMenu) mobileMenu.addEventListener("click", () => {
    const nav = document.querySelector(".desktop-nav");
    if (nav) nav.classList.toggle("open");
  });
  document.querySelectorAll(".desktop-nav a").forEach((link) => {
    link.addEventListener("click", () => document.querySelector(".desktop-nav")?.classList.remove("open"));
  });

  renderProviderCards(providers);
  renderMapMarkers(providers);
})();
