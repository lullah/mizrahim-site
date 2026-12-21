function toggleCountry(button,id){const panel=document.getElementById(id);const open=panel.classList.toggle("open");button.setAttribute("aria-expanded",String(open));}
  const translations = [...document.querySelectorAll("[data-fr][data-en]")];
  const richTranslations = [...document.querySelectorAll("[data-fr-html][data-en-html]")];
  const langToggle = document.getElementById("langToggle");
  const menuToggle = document.getElementById("menuToggle");
  const navlinks = document.getElementById("navlinks");
  const migrationMapDialog = document.querySelector(".migration-map-dialog");
  const migrationMapDialogContent = document.querySelector(".migration-map-dialog-content");
  const migrationMapExpandButton = document.querySelector(".migration-map-expand");
  const migrationMapCloseButton = document.querySelector(".migration-map-close");
  const migrationRoutes = {
    israel: [
      { start: [151, 462], control: [440, 402], end: [752, 487] },
      { start: [382, 435], control: [560, 390], end: [752, 487] },
      { start: [917, 769], control: [830, 630], end: [752, 487] },
      { start: [889, 470], control: [820, 438], end: [752, 487] }
    ],
    europe: [
      { start: [151, 462], control: [185, 308], end: [283, 184] },
      { start: [283, 417], control: [295, 340], end: [318, 280] },
      { start: [382, 435], control: [365, 345], end: [424, 305] },
      { start: [753, 450], control: [610, 330], end: [424, 305] }
    ],
    usa: [
      { start: [151, 462], control: [70, 355], end: [24, 264] },
      { start: [283, 417], control: [115, 345], end: [24, 264] },
      { start: [382, 435], control: [170, 335], end: [24, 264] }
    ]
  };
  let activeMigrationDestination = "israel";
  function updateMigrationMap(destination = activeMigrationDestination) {
    activeMigrationDestination = destination;
    const language = document.documentElement.lang === "en" ? "en" : "fr";
    document.querySelectorAll(".migration-map").forEach(map => {
      const svg = map.querySelector(".migration-map-routes");
      const controls = map.querySelector(".migration-map-controls");
      const status = map.querySelector(".migration-map-status");
      if (!svg || !status) return;
      svg.replaceChildren();
      const routes = document.createElementNS("http://www.w3.org/2000/svg", "g");
      routes.classList.add("migration-route-layer");
      routes.dataset.destination = destination;
      const destinations = new Set();
      migrationRoutes[destination].forEach(({ start, control, end }) => {
        const pathData = `M ${start[0]} ${start[1]} Q ${control[0]} ${control[1]} ${end[0]} ${end[1]}`;
        const outline = document.createElementNS("http://www.w3.org/2000/svg", "path");
        outline.classList.add("migration-route-outline");
        outline.setAttribute("d", pathData);
        routes.append(outline);
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.classList.add("migration-route");
        path.setAttribute("d", pathData);
        routes.append(path);
        destinations.add(`${end[0]},${end[1]}`);
      });
      destinations.forEach(point => {
        const [x, y] = point.split(",");
        const marker = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        marker.classList.add("migration-destination-marker");
        marker.setAttribute("cx", x);
        marker.setAttribute("cy", y);
        marker.setAttribute("r", "8");
        routes.append(marker);
      });
      svg.append(routes);
      if (controls) controls.dataset.destination = destination;
      map.querySelectorAll(".migration-map-button").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.destination === destination));
      });
      const statusText = destination === "israel"
        ? { fr: "Les départs vers Israël sont mis en évidence.", en: "Departures to Israel are highlighted." }
        : destination === "europe"
          ? { fr: "Les départs vers l’Europe sont mis en évidence.", en: "Departures to Europe are highlighted." }
          : { fr: "Les départs vers les États-Unis sont mis en évidence.", en: "Departures to the United States are highlighted." };
      status.textContent = statusText[language];
    });
  }
  function bindMigrationMapButtons(map) {
    map.querySelectorAll(".migration-map-button").forEach(button => {
      button.addEventListener("click", () => updateMigrationMap(button.dataset.destination));
    });
  }
  let currentLang = localStorage.getItem("mizrahim-language") || "fr";
  function setMenuOpen(open){
    navlinks.classList.toggle("open",open);
    menuToggle.setAttribute("aria-expanded",String(open));
    menuToggle.setAttribute("aria-label",currentLang === "fr" ? (open ? "Fermer le menu" : "Ouvrir le menu") : (open ? "Close menu" : "Open menu"));
  }
  function setLanguage(lang){
    currentLang = lang;
    localStorage.setItem("mizrahim-language", lang);
    document.documentElement.lang = lang;
    translations.forEach(el => {
      const value = el.getAttribute("data-" + lang);
      if (value !== null) {
        // Preserve nested small labels and inline markup where present.
        if (el.children.length === 0) el.textContent = value;
        else {
          const nested = el.querySelector("small");
          if (nested && el.childNodes.length) {
            const textNode = [...el.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
            if (textNode) textNode.textContent = value;
          } else el.textContent = value;
        }
      }
    });
    richTranslations.forEach(el => {
      el.innerHTML = el.getAttribute("data-" + lang + "-html");
    });
    document.querySelectorAll("[data-fr-placeholder][data-en-placeholder]").forEach(el => {
      el.placeholder = el.getAttribute("data-" + lang + "-placeholder");
    });
    document.querySelectorAll("[data-fr-alt][data-en-alt]").forEach(el => {
      el.alt = el.getAttribute("data-" + lang + "-alt");
    });
    document.querySelectorAll("[data-fr-aria-label][data-en-aria-label]").forEach(el => {
      el.setAttribute("aria-label", el.getAttribute("data-" + lang + "-aria-label"));
    });
    document.querySelectorAll("[data-fr-title][data-en-title]").forEach(el => {
      el.setAttribute("title", el.getAttribute("data-" + lang + "-title"));
    });
    document.querySelectorAll("meta[data-fr-content][data-en-content]").forEach(el => {
      el.setAttribute("content", el.getAttribute("data-" + lang + "-content"));
    });
    migrationMapDialogContent?.querySelectorAll("[data-fr][data-en]").forEach(el => {
      el.textContent = el.getAttribute("data-" + lang);
    });
    migrationMapDialogContent?.querySelectorAll("[data-fr-aria-label][data-en-aria-label]").forEach(el => {
      el.setAttribute("aria-label", el.getAttribute("data-" + lang + "-aria-label"));
    });
    migrationMapDialogContent?.querySelectorAll("[data-fr-alt][data-en-alt]").forEach(el => {
      el.alt = el.getAttribute("data-" + lang + "-alt");
    });
    updateMigrationMap();
    langToggle.textContent = lang === "fr" ? "EN" : "FR";
    langToggle.setAttribute("aria-label", lang === "fr" ? "Passer en anglais" : "Switch to French");
    setMenuOpen(navlinks.classList.contains("open"));
  }
  setLanguage(currentLang);
  langToggle.addEventListener("click", () => setLanguage(currentLang === "fr" ? "en" : "fr"));
  document.querySelectorAll(".migration-map").forEach(bindMigrationMapButtons);
  const heroSlideshow = document.querySelector(".hero-slideshow");
  if (heroSlideshow) {
    const heroSlides = [...heroSlideshow.querySelectorAll(".hero-slide")];
    const heroCaption = document.querySelector(".hero-slide-caption");
    const heroCount = document.querySelector(".hero-carousel-current");
    const heroPrev = document.querySelector(".hero-carousel-prev");
    const heroNext = document.querySelector(".hero-carousel-next");
    const heroToggle = document.querySelector(".hero-carousel-toggle");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let activeHeroSlide = 0;
    let autoplayEnabled = !reducedMotion.matches;
    let autoplayTimer;
    const updateAutoplayControl = () => {
      heroToggle.textContent = autoplayEnabled ? "Ⅱ" : "▶";
      heroToggle.setAttribute("aria-pressed", String(!autoplayEnabled));
    };
    const scheduleAutoplay = () => {
      window.clearTimeout(autoplayTimer);
      if (!autoplayEnabled || document.hidden) return;
      autoplayTimer = window.setTimeout(() => showHeroSlide(activeHeroSlide + 1), 7000);
    };
    const showHeroSlide = index => {
      activeHeroSlide = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((slide, slideIndex) => {
        const active = slideIndex === activeHeroSlide;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      const activeSlide = heroSlides[activeHeroSlide];
      heroCaption.dataset.fr = activeSlide.dataset.captionFr;
      heroCaption.dataset.en = activeSlide.dataset.captionEn;
      heroCaption.textContent = activeSlide.dataset["caption" + (currentLang === "en" ? "En" : "Fr")];
      heroCount.textContent = String(activeHeroSlide + 1).padStart(2, "0");
      scheduleAutoplay();
    };
    heroPrev.addEventListener("click", () => showHeroSlide(activeHeroSlide - 1));
    heroNext.addEventListener("click", () => showHeroSlide(activeHeroSlide + 1));
    heroToggle.addEventListener("click", () => {
      autoplayEnabled = !autoplayEnabled;
      updateAutoplayControl();
      scheduleAutoplay();
    });
    document.addEventListener("visibilitychange", scheduleAutoplay);
    updateAutoplayControl();
    showHeroSlide(0);
  }
  migrationMapExpandButton?.addEventListener("click", () => {
    const map = document.querySelector(".migration-map");
    if (!map || !migrationMapDialog || !migrationMapDialogContent) return;
    const expandedMap = map.cloneNode(true);
    expandedMap.classList.add("migration-map--expanded");
    expandedMap.querySelector(".migration-map-expand")?.remove();
    migrationMapDialogContent.replaceChildren(expandedMap);
    bindMigrationMapButtons(expandedMap);
    updateMigrationMap();
    migrationMapDialog.showModal();
    migrationMapCloseButton?.focus();
  });
  migrationMapCloseButton?.addEventListener("click", () => migrationMapDialog?.close());
  migrationMapDialog?.addEventListener("close", () => {
    migrationMapDialogContent?.replaceChildren();
    migrationMapExpandButton?.focus();
  });
  menuToggle.addEventListener("click", () => setMenuOpen(!navlinks.classList.contains("open")));
  document.querySelectorAll("#navlinks a").forEach(a => a.addEventListener("click", () => setMenuOpen(false)));
  document.addEventListener("keydown", event => {
    if(event.key === "Escape" && migrationMapDialog?.open){
      event.preventDefault();
      migrationMapDialog.close();
      return;
    }
    if(event.key === "Escape" && navlinks.classList.contains("open")){
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
  const samePerson = document.getElementById("samePerson");
  if (samePerson) {
    const identityFields = document.getElementById("witnessIdentityFields");
    const links = [["nom_contact", "nom_temoin"], ["prenom_contact", "prenom_temoin"], ["age_contact", "age_temoin"], ["residence_contact", "residence_actuelle"]];
    const syncIdentity = () => {
      identityFields.hidden = samePerson.checked;
      if (samePerson.checked) links.forEach(([source, target]) => {
        document.querySelector(`[name="${target}"]`).value = document.querySelector(`[name="${source}"]`).value;
      });
    };
    samePerson.addEventListener("change", syncIdentity);
    links.forEach(([source]) => document.querySelector(`[name="${source}"]`).addEventListener("input", syncIdentity));
  }
  const historyCarousel = document.querySelector(".history-carousel-viewport");
  if (historyCarousel) {
    const historyRegion = document.querySelector(".history-carousel");
    const historySlides = [...historyCarousel.querySelectorAll(".history-carousel-slide")];
    const historyCount = document.querySelector(".history-carousel-count");
    const historyPrev = document.querySelector(".history-carousel-prev");
    const historyNext = document.querySelector(".history-carousel-next");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let autoplayTimer;
    let activeHistorySlide = 0;
    const updateHistoryCarousel = () => {
      activeHistorySlide = Math.max(0, Math.min(historySlides.length - 1, Math.round(historyCarousel.scrollLeft / historyCarousel.clientWidth)));
      historyCount.textContent = `${activeHistorySlide + 1} / ${historySlides.length}`;
    };
    const scheduleAutoplay = () => {
      window.clearTimeout(autoplayTimer);
      if (reducedMotion.matches || document.hidden) return;
      autoplayTimer = window.setTimeout(() => {
        goToHistorySlide((activeHistorySlide + 1) % historySlides.length);
      }, 7000);
    };
    const goToHistorySlide = index => {
      const nextIndex = (index + historySlides.length) % historySlides.length;
      activeHistorySlide = nextIndex;
      historyCount.textContent = `${activeHistorySlide + 1} / ${historySlides.length}`;
      historyCarousel.scrollTo({
        left: nextIndex * historyCarousel.clientWidth,
        behavior: reducedMotion.matches ? "auto" : "smooth"
      });
      scheduleAutoplay();
    };
    historyPrev.addEventListener("click", () => goToHistorySlide(activeHistorySlide - 1));
    historyNext.addEventListener("click", () => goToHistorySlide(activeHistorySlide + 1));
    historyCarousel.addEventListener("scroll", () => {
      window.requestAnimationFrame(() => {
        updateHistoryCarousel();
        scheduleAutoplay();
      });
    }, {passive: true});
    historyCarousel.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToHistorySlide(activeHistorySlide - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToHistorySlide(activeHistorySlide + 1);
      }
    });
    document.addEventListener("visibilitychange", scheduleAutoplay);
    window.addEventListener("resize", () => {
      updateHistoryCarousel();
      scheduleAutoplay();
    });
    updateHistoryCarousel();
    scheduleAutoplay();
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
