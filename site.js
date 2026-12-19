function toggleCountry(button,id){const panel=document.getElementById(id);const open=panel.classList.toggle("open");button.setAttribute("aria-expanded",String(open));}
  const translations = [...document.querySelectorAll("[data-fr][data-en]")];
  const richTranslations = [...document.querySelectorAll("[data-fr-html][data-en-html]")];
  const langToggle = document.getElementById("langToggle");
  const menuToggle = document.getElementById("menuToggle");
  const navlinks = document.getElementById("navlinks");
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
    if (window.refreshHistoryCarouselControls) window.refreshHistoryCarouselControls();
    langToggle.textContent = lang === "fr" ? "EN" : "FR";
    langToggle.setAttribute("aria-label", lang === "fr" ? "Passer en anglais" : "Switch to French");
    setMenuOpen(navlinks.classList.contains("open"));
  }
  setLanguage(currentLang);
  langToggle.addEventListener("click", () => setLanguage(currentLang === "fr" ? "en" : "fr"));
  menuToggle.addEventListener("click", () => setMenuOpen(!navlinks.classList.contains("open")));
  document.querySelectorAll("#navlinks a").forEach(a => a.addEventListener("click", () => setMenuOpen(false)));
  document.addEventListener("keydown", event => {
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
    const historyToggle = document.querySelector(".history-carousel-toggle");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let userPaused = reducedMotion.matches;
    let pointerPaused = false;
    let focusPaused = false;
    let autoplayTimer;
    let activeHistorySlide = 0;
    const updateHistoryCarousel = () => {
      activeHistorySlide = Math.max(0, Math.min(historySlides.length - 1, Math.round(historyCarousel.scrollLeft / historyCarousel.clientWidth)));
      historyCount.textContent = `${activeHistorySlide + 1} / ${historySlides.length}`;
    };
    const refreshPauseButton = () => {
      const paused = userPaused;
      const language = currentLang === "fr" ? "fr" : "en";
      historyToggle.textContent = paused ? (language === "fr" ? "Reprendre" : "Resume") : "Pause";
      historyToggle.setAttribute("aria-label", paused
        ? (language === "fr" ? "Reprendre le défilement automatique" : "Resume automatic slideshow")
        : (language === "fr" ? "Mettre en pause le défilement automatique" : "Pause automatic slideshow"));
      historyToggle.setAttribute("aria-pressed", String(paused));
    };
    window.refreshHistoryCarouselControls = refreshPauseButton;
    const scheduleAutoplay = () => {
      window.clearTimeout(autoplayTimer);
      if (userPaused || pointerPaused || focusPaused || document.hidden) return;
      autoplayTimer = window.setTimeout(() => {
        goToHistorySlide((activeHistorySlide + 1) % historySlides.length);
      }, 8000);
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
    historyToggle.addEventListener("click", () => {
      userPaused = !userPaused;
      if (!userPaused) {
        pointerPaused = false;
        focusPaused = false;
      }
      refreshPauseButton();
      scheduleAutoplay();
    });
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
    historyRegion.addEventListener("mouseenter", () => { pointerPaused = true; scheduleAutoplay(); });
    historyRegion.addEventListener("mouseleave", () => { pointerPaused = false; scheduleAutoplay(); });
    historyRegion.addEventListener("focusin", () => { focusPaused = true; scheduleAutoplay(); });
    historyRegion.addEventListener("focusout", event => {
      if (!historyRegion.contains(event.relatedTarget)) {
        focusPaused = false;
        scheduleAutoplay();
      }
    });
    document.addEventListener("visibilitychange", scheduleAutoplay);
    window.addEventListener("resize", () => {
      updateHistoryCarousel();
      scheduleAutoplay();
    });
    refreshPauseButton();
    updateHistoryCarousel();
    scheduleAutoplay();
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
