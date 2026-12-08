/* Dhaka HomeFinder growth layer — static, privacy-conscious enhancements.
   Sponsorship is manually controlled; no listing is marked paid by default.
   Analytics in this file are browser-local only (not site-wide reporting). */
(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
  const providers = Array.isArray(window.DHAKA_HOMEFINDER_PROVIDERS) ? window.DHAKA_HOMEFINDER_PROVIDERS : [];
  const config = window.DHF_DIRECTORY_CONFIG || { sponsoredIds: [], featuredIds: [] };
  const sponsored = new Set(config.sponsoredIds || []);
  const featured = new Set(config.featuredIds || []);
  const KEY = "dhf-local-insights-v1";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{"views":0,"calls":0,"websiteClicks":0,"whatsappClicks":0,"profiles":{},"days":{}}'); } catch (_) { return {views:0,calls:0,websiteClicks:0,whatsappClicks:0,profiles:{},days:{}}; } };
  let stats = read();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (_) {} };
  const day = new Date().toISOString().slice(0,10);
  const bump = (kind, id) => {
    stats[kind] = (stats[kind] || 0) + 1;
    if (id) stats.profiles[id] = (stats.profiles[id] || 0) + 1;
    stats.days[day] = (stats.days[day] || 0) + 1;
    save();
  };
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast = message => {
    const el = $("#toast");
    if (el) { el.textContent = message; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2600); }
  };
  function decorateCards() {
    const grid = $("#providerResults");
    if (!grid) return;
    const cards = $$(".provider-card", grid);
    cards.forEach(card => {
      const id = card.dataset.providerCard;
      if (!id || card.dataset.growthDecorated === "1") return;
      card.dataset.growthDecorated = "1";
      if (sponsored.has(id) || featured.has(id)) {
        const tag = document.createElement("span");
        tag.className = "dhf-sponsored-tag";
        tag.textContent = sponsored.has(id) ? "Sponsored · Paid placement" : "Featured listing";
        $(".provider-card-top", card)?.append(tag);
        card.classList.add("dhf-promoted-card");
      }
    });
    const promoted = cards.filter(card => sponsored.has(card.dataset.providerCard) || featured.has(card.dataset.providerCard));
    const currentTop = cards.slice(0, promoted.length).map(card => card.dataset.providerCard).join("|");
    const desiredTop = promoted.map(card => card.dataset.providerCard).join("|");
    if (promoted.length && currentTop !== desiredTop) {
      const fragment = document.createDocumentFragment();
      promoted.forEach(card => fragment.append(card));
      grid.prepend(fragment);
    }
  }
  function addPromotionSection() {
    const join = $("#join");
    if (!join || $("#dhf-promotion-plans")) return;
    const section = document.createElement("section");
    section.id = "dhf-promotion-plans";
    section.className = "dhf-promotion-plans";
    section.innerHTML = '<div class="dhf-plan-heading"><span>FOR DHAKA BUSINESSES</span><h2>আপনার প্রতিষ্ঠানকে আরও মানুষের কাছে পৌঁছে দিন</h2><p>সাধারণ listing বিনামূল্যে। ব্যবসার প্রচারের জন্য আলাদা paid placement পাওয়া যাবে।</p></div><div class="dhf-plan-grid"><article><small>STARTER PROMOTION</small><h3>Featured</h3><strong>৳499 <i>/ মাস</i></strong><p>Category page-এ highlighted placement, Featured label এবং অতিরিক্ত profile information.</p></article><article class="dhf-plan-premium"><small>MORE VISIBILITY</small><h3>Premium</h3><strong>৳999 <i>/ মাস</i></strong><p>Featured সুবিধার সঙ্গে priority placement ও browser-local click report demonstration.</p></article><article><small>BRAND AWARENESS</small><h3>Banner</h3><strong>৳1,500 <i>/ মাস থেকে</i></strong><p>Homepage বা relevant category-তে sponsored banner placement.</p></article></div><p class="dhf-plan-note">এগুলো প্রাথমিক পরীক্ষামূলক মূল্য, নিশ্চিত reach বা sales-এর প্রতিশ্রুতি নয়। Paid placement স্পষ্টভাবে Sponsored হিসেবে চিহ্নিত হবে। তালিকাভুক্তির আগে ব্যবসার তথ্য পর্যালোচনা করা হবে।</p><a class="button button-light" href="#join">প্রমোশন নিয়ে কথা বলুন ↗</a>';
    join.insertAdjacentElement("afterend", section);
  }
  function addLocalInsightsEntry() {
    const footer = $(".site-footer");
    if (!footer || $("#dhf-insights-open")) return;
    const button = document.createElement("button");
    button.id = "dhf-insights-open";
    button.className = "dhf-insights-open";
    button.type = "button";
    button.textContent = "এই ব্রাউজারের Directory Insights";
    button.addEventListener("click", openInsights);
    footer.append(button);
  }
  function openInsights() {
    const modal = $("#detailModal");
    if (!modal) return;
    const top = Object.entries(stats.profiles || {}).sort((a,b)=>b[1]-a[1]).slice(0,8);
    const names = top.map(([id,count]) => {
      const p = providers.find(x=>x.id===id);
      return '<tr><td>'+escapeHtml(p?.name || id)+'</td><td>'+count+'</td></tr>';
    }).join("") || '<tr><td colspan="2">এখনো profile click নেই</td></tr>';
    modal.innerHTML = '<div class="modal-backdrop" data-close-modal></div><section class="modal-panel dhf-insights-panel" role="dialog" aria-modal="true" aria-labelledby="dhfInsightsTitle"><button class="modal-close" data-close-modal aria-label="Close">×</button><div class="modal-eyebrow">LOCAL BROWSER DATA ONLY</div><h2 id="dhfInsightsTitle">Directory Insights</h2><p class="request-explain">এই রিপোর্ট শুধু এই browser/device-এ সংরক্ষিত interaction দেখায়। এটি সব visitor-এর traffic নয় এবং কোনো server-এ পাঠানো হয় না।</p><div class="dhf-insights-grid"><div><b>'+stats.views+'</b><small>Profile opens</small></div><div><b>'+stats.calls+'</b><small>Call clicks</small></div><div><b>'+stats.whatsappClicks+'</b><small>WhatsApp clicks</small></div><div><b>'+stats.websiteClicks+'</b><small>Website clicks</small></div></div><h3>Most opened profiles</h3><table class="dhf-insights-table"><thead><tr><th>Business</th><th>Opens</th></tr></thead><tbody>'+names+'</tbody></table><div class="request-actions"><button class="provider-action primary" id="dhf-export-insights" type="button">CSV Export</button><button class="provider-action" id="dhf-reset-insights" type="button">এই browser-এর data reset</button></div></section>';
    modal.classList.add("open");
    document.body.classList.add("modal-open");
    $("#dhf-export-insights", modal)?.addEventListener("click", exportInsights);
    $("#dhf-reset-insights", modal)?.addEventListener("click", () => {
      if (!window.confirm("এই browser-এ রাখা local insights মুছে ফেলবেন?")) return;
      stats = {views:0,calls:0,websiteClicks:0,whatsappClicks:0,profiles:{},days:{}};
      save(); toast("Local insights reset হয়েছে।"); modal.classList.remove("open"); modal.innerHTML=""; document.body.classList.remove("modal-open");
    });
  }
  function exportInsights() {
    const rows = [["Metric","Count"],["Profile opens",stats.views],["Call clicks",stats.calls],["WhatsApp clicks",stats.whatsappClicks],["Website clicks",stats.websiteClicks],[""],["Business","Profile opens"]];
    Object.entries(stats.profiles || {}).forEach(([id,count]) => rows.push([providers.find(p=>p.id===id)?.name || id,count]));
    const csv = rows.map(row=>row.map(value=>'"'+String(value ?? "").replace(/"/g,'""')+'"').join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));
    const a = document.createElement("a"); a.href=url; a.download="dhaka-homefinder-local-insights.csv"; a.click(); URL.revokeObjectURL(url);
  }
  function addStructuredData() {
    if ($("#dhf-website-schema")) return;
    const data = {"@context":"https://schema.org","@type":"WebSite","name":"Dhaka HomeFinder","url":"https://mohammadrajon995-sudo.github.io/dhaka-homefinder/","description":"ঢাকার স্থানীয় হোম সার্ভিস ও ব্যবসা খুঁজুন ক্যাটাগরি এবং এলাকা অনুযায়ী।","inLanguage":["bn","en"],"publisher":{"@type":"Organization","name":"RAJON NEURAL"}};
    const script=document.createElement("script");script.id="dhf-website-schema";script.type="application/ld+json";script.textContent=JSON.stringify(data);document.head.append(script);
  }
  function trackInteractions() {
    document.addEventListener("click", event => {
      const profile = event.target.closest("[data-profile], [data-provider-card]");
      if (profile) {
        const id = profile.dataset.profile || profile.dataset.providerCard;
        if (id) bump("views", id);
      }
      const link = event.target.closest("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (href.startsWith("tel:")) bump("calls");
      else if (/wa\.me|whatsapp/i.test(href)) bump("whatsappClicks");
      else if (/^https?:/i.test(href) && !href.includes("mohammadrajon995-sudo.github.io/dhaka-homefinder")) bump("websiteClicks");
    }, true);
  }
  function addMobileAreaDiscovery() {
    const chips = $("#areaChips");
    if (!chips || $("#dhf-more-areas")) return;
    const all = ["Gulshan","Banani","Badda","Rampura","Motijheel","Jatrabari","Tejgaon","Agargaon","Shewrapara","Khilgaon","Lalbagh","Wari"];
    const wrap = document.createElement("details");
    wrap.id="dhf-more-areas"; wrap.className="dhf-more-areas";
    wrap.innerHTML='<summary>আরও এলাকা দেখুন</summary><div class="dhf-more-area-chips">'+all.map(a=>'<button type="button" data-dhf-area="'+escapeHtml(a)+'">'+escapeHtml(a)+'</button>').join("")+'</div>';
    chips.insertAdjacentElement("afterend",wrap);
    wrap.addEventListener("click",event=>{
      const b=event.target.closest("[data-dhf-area]"); if(!b)return;
      const select=$("#areaSelect"); if(select){select.value=b.dataset.dhfArea;select.dispatchEvent(new Event("change",{bubbles:true}));}
      $("#directory")?.scrollIntoView({behavior:"smooth"});
    });
  }
  function init() {
    stats.views = Number(stats.views)||0; stats.calls=Number(stats.calls)||0; stats.websiteClicks=Number(stats.websiteClicks)||0; stats.whatsappClicks=Number(stats.whatsappClicks)||0;
    addStructuredData(); addPromotionSection(); addLocalInsightsEntry(); addMobileAreaDiscovery(); trackInteractions();
    const grid=$("#providerResults");
    if(grid){new MutationObserver(decorateCards).observe(grid,{childList:true});decorateCards();}
    const sort=$("#sortSelect");
    if(sort && !Array.from(sort.options).some(o=>o.value==="featured")){
      const option=document.createElement("option"); option.value="featured"; option.textContent="Featured first"; sort.append(option);
    }
    if(sort) sort.addEventListener("change",()=>{ if(sort.value==="featured") decorateCards(); });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true}); else init();
})();