// ==========================
// UTILITÁRIOS
// ==========================
function select(selector, scope = document) {
  return scope.querySelector(selector);
}

function selectAll(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

// ==========================
// PRÉ-LOADER
// ==========================
window.addEventListener("load", () => {
  const preloader = select("#preloader");
  if (preloader) {
    preloader.classList.add("hidden");
    setTimeout(() => preloader.remove(), 700);
  }
});

// ==========================
// HEADER / MENU MOBILE
// ==========================
document.addEventListener("DOMContentLoaded", () => {
  const btnMobile = select("#btn-mobile");
  const nav = select("#nav");

  if (btnMobile && nav) {
    btnMobile.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("active");
      btnMobile.classList.toggle("open", isOpen);
      btnMobile.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Fecha o menu ao clicar em um link
    nav.addEventListener("click", (e) => {
      if (e.target.tagName === "A" && nav.classList.contains("active")) {
        nav.classList.remove("active");
        btnMobile.classList.remove("open");
        btnMobile.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Atualiza o ano no footer
  const anoSpan = select("#ano-atual");
  if (anoSpan) {
    anoSpan.textContent = new Date().getFullYear();
  }

  // Inicializações extras
  initScrollProgress();
  initBackToTop();
  initScrollAnimations();
  initLazyLoading();
  initCounters();
  initPortfolioModal();
  initPortfolioFilter();
  initSimulador();
  initComparador();
});

// ==========================
// BARRA DE PROGRESSO SCROLL
// ==========================
function initScrollProgress() {
  const bar = select("#scroll-progress");
  if (!bar) return;

  const update = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const progress = docHeight > 0 ? scrollTop / docHeight : 0;
    bar.style.transform = `scaleX(${progress})`;
  };

  window.addEventListener("scroll", update);
  update();
}

// ==========================
// BOTÃO VOLTAR AO TOPO
// ==========================
function initBackToTop() {
  const btn = select("#back-to-top");
  if (!btn) return;

  const toggleVisibility = () => {
    if (window.scrollY > 500) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  };

  window.addEventListener("scroll", toggleVisibility);
  toggleVisibility();

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ==========================
// ANIMAÇÕES AO ROLAR
// ==========================
function initScrollAnimations() {
  const animatables = selectAll("[data-animate]");
  if (!animatables.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.25,
    }
  );

  animatables.forEach((el) => observer.observe(el));
}

// ==========================
// LAZY LOADING DE IMAGENS
// ==========================
function initLazyLoading() {
  const lazyImages = selectAll("img.lazy-image[data-src]");
  if (!lazyImages.length) return;

  const loadImage = (img) => {
    const src = img.getAttribute("data-src");
    if (!src) return;
    img.src = src;
    img.addEventListener("load", () => {
      img.classList.add("loaded");
      img.removeAttribute("data-src");
    });
  };

  if ("IntersectionObserver" in window) {
    const imgObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            loadImage(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "100px 0px" }
    );

    lazyImages.forEach((img) => imgObserver.observe(img));
  } else {
    // Fallback simples
    lazyImages.forEach(loadImage);
  }
}

// ==========================
// CONTADORES ANIMADOS
// ==========================
function initCounters() {
  const counters = selectAll(".contador-numero[data-target]");
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute("data-target"), 10);
    if (isNaN(target)) return;

    let current = 0;
    const duration = 1500;
    const startTime = performance.now();

    const update = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      current = Math.floor(progress * target);
      el.textContent = current;
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target;
      }
    };

    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  counters.forEach((c) => observer.observe(c));
}

// ==========================
// MODAL DE PROJETOS
// ==========================
function initPortfolioModal() {
  const items = selectAll(".portfolio-item");
  const modal = select("#portfolio-modal");
  if (!items.length || !modal) return;

  const imgEl = select("#modal-image", modal);
  const titleEl = select("#modal-title", modal);
  const descEl = select("#modal-description", modal);
  const closeBtn = select(".modal-close", modal);
  const backdrop = select(".modal-backdrop", modal);

  const openModal = (item) => {
    const title = item.getAttribute("data-title") || "";
    const description = item.getAttribute("data-description") || "";
    const img = select("img", item);

    if (img && img.src) {
      imgEl.src = img.src;
      imgEl.alt = img.alt || title;
    }
    titleEl.textContent = title;
    descEl.textContent = description;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  items.forEach((item) => {
    item.addEventListener("click", () => openModal(item));
  });

  [closeBtn, backdrop].forEach((el) => {
    if (!el) return;
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });
}

// ==========================
// FILTRO DE PORTFÓLIO
// ==========================
function initPortfolioFilter() {
  const buttons = selectAll(".filter-btn");
  const items = selectAll(".portfolio-item");
  if (!buttons.length || !items.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");

      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      items.forEach((item) => {
        const category = item.getAttribute("data-category");
        const show = filter === "all" || category === filter;
        item.classList.toggle("hidden", !show);
      });
    });
  });
}

// ==========================
// SIMULADOR DE ORÇAMENTO
// ==========================
function initSimulador() {
  const form = select("#simulador-form");
  const resultBox = select("#simulador-resultado");
  const valorEl = select("#resultado-valor");
  const rangeEl = select("#resultado-range");

  if (!form || !resultBox || !valorEl || !rangeEl) return;

  const formatBRL = (value) =>
    value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
    });

  const animateValue = (el, from, to, duration) => {
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.floor(from + (to - from) * progress);
      el.textContent = formatBRL(value);
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const metragem = parseFloat(select("#metragem").value);
    const tipo = select("#tipo-projeto").value;
    const acabamento = select("#acabamento").value;
    const consultoria = select("#consultoria").checked;

    if (!metragem || !tipo || !acabamento) return;

    // Valores base por m²
    let baseM2 = 0;
    if (tipo === "residencial") baseM2 = 150;
    if (tipo === "comercial") baseM2 = 170;
    if (tipo === "interiores") baseM2 = 130;

    // Fator por acabamento
    let fatorAcabamento = 1;
    if (acabamento === "essencial") fatorAcabamento = 1;
    if (acabamento === "intermediario") fatorAcabamento = 1.2;
    if (acabamento === "premium") fatorAcabamento = 1.4;

    let estimativa = metragem * baseM2 * fatorAcabamento;

    if (consultoria) {
      estimativa *= 1.15; // 15% a mais com consultoria de obra
    }

    const min = Math.round(estimativa * 0.9);
    const max = Math.round(estimativa * 1.25);

    // Animação do valor principal
    const currentValue = parseInt(
      valorEl.textContent.replace(/\D/g, "") || "0",
      10
    );
    animateValue(valorEl, currentValue || 0, estimativa, 800);

    rangeEl.textContent = `Faixa estimada: ${formatBRL(min)} a ${formatBRL(
      max
    )}`;

    resultBox.classList.add("visible");
  });
}

// ==========================
// COMPARADOR ANTES/DEPOIS
// ==========================
function initComparador() {
  const slider = select("#compare-slider");
  const afterImg = select("#comparador-after-img");
  if (!slider || !afterImg) return;

  const update = () => {
    const value = slider.value;
    afterImg.style.width = `${value}%`;
  };

  slider.addEventListener("input", update);
  update();
}