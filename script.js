(() => {
  const root = document.documentElement;
  const buttons = document.querySelectorAll(".lang-btn");
  const note = document.getElementById("form-note");
  const form = document.getElementById("pickup-form");

  const applyLang = (lang) => {
    root.classList.remove("lang-en", "lang-ta", "lang-both");
    root.classList.add(`lang-${lang}`);
    buttons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === lang);
    });
  };

  const saved = localStorage.getItem("st_lang");
  applyLang(saved || "both");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const lang = btn.dataset.lang;
      localStorage.setItem("st_lang", lang);
      applyLang(lang);
    });
  });

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (note) {
        note.textContent = "Thanks! We will contact you shortly for pickup details.";
      }
      form.reset();
    });
  }
})();
