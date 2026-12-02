(() => {
  const tiles = Array.from(document.querySelectorAll(".work-tile"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCat = document.getElementById("lightbox-cat");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxVariations = document.getElementById("lightbox-variations");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");
  const copyDiscordBtn = document.getElementById("copy-discord-btn");
  const discordCopied = document.getElementById("discord-copied");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const emailCopied = document.getElementById("email-copied");

  const projects = tiles.map((tile) => {
    const img = tile.querySelector("img");
    const title = tile.dataset.title || tile.querySelector(".tile-title")?.textContent || "";
    const tag = tile.dataset.tag || tile.querySelector(".tile-tag")?.textContent || "";
    let variations = [];

    if (tile.dataset.variations) {
      try {
        variations = JSON.parse(tile.dataset.variations);
      } catch {
        variations = [];
      }
    }

    if (!variations.length && img) {
      variations = [
        {
          src: img.getAttribute("src"),
          label: title,
        },
      ];
    }

    return {
      title,
      tag,
      alt: img?.getAttribute("alt") || title,
      variations,
    };
  });

  let projectIndex = 0;
  let variationIndex = 0;

  function renderVariation() {
    const project = projects[projectIndex];
    const variation = project.variations[variationIndex];
    lightboxImg.src = variation.src;
    lightboxImg.alt = `${project.title} — ${variation.label}`;

    if (project.variations.length > 1) {
      lightboxTitle.textContent = `${project.title} (${variation.label})`;
    } else {
      lightboxTitle.textContent = project.title;
    }

    const buttons = lightboxVariations.querySelectorAll(".variation-btn");
    buttons.forEach((btn, idx) => {
      btn.classList.toggle("active", idx === variationIndex);
    });
  }

  function renderProject(newProjectIndex, newVariationIndex = 0) {
    projectIndex = (newProjectIndex + projects.length) % projects.length;
    const project = projects[projectIndex];
    variationIndex = Math.max(0, Math.min(newVariationIndex, project.variations.length - 1));

    lightboxCat.textContent = project.tag;
    lightboxCounter.textContent = `${projectIndex + 1} / ${projects.length}`;

    lightboxVariations.innerHTML = "";
    if (project.variations.length > 1) {
      lightboxVariations.classList.add("visible");
      project.variations.forEach((variant, vIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "variation-btn";
        btn.innerHTML = `<img src="${variant.src}" alt="" /><span>${variant.label}</span>`;
        btn.addEventListener("click", () => {
          variationIndex = vIdx;
          renderVariation();
        });
        lightboxVariations.appendChild(btn);
      });
    } else {
      lightboxVariations.classList.remove("visible");
    }

    renderVariation();
  }

  function openLightbox(index) {
    renderProject(index, 0);
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  tiles.forEach((tile, index) => {
    tile.addEventListener("click", () => openLightbox(index));
  });

  // Resilient retry if a mobile connection blips while loading an image
  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      const retries = Number(img.dataset.retries || "0");
      if (retries >= 2 || !img.getAttribute("src")) return;
      img.dataset.retries = String(retries + 1);
      const baseSrc = img.getAttribute("src").split("?")[0];
      setTimeout(() => {
        img.src = `${baseSrc}?retry=${retries + 1}`;
      }, 450 * (retries + 1));
    });
  });

  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", () => renderProject(projectIndex - 1, 0));
  nextBtn.addEventListener("click", () => renderProject(projectIndex + 1, 0));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") renderProject(projectIndex - 1, 0);
    if (e.key === "ArrowRight") renderProject(projectIndex + 1, 0);
  });

  function wireCopy(trigger, badge, fallbackText) {
    if (!trigger || !badge) return;
    trigger.addEventListener("click", async () => {
      const text = trigger.dataset.copy || fallbackText;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Fallback if clipboard API is restricted
      }
      badge.classList.add("show");
      setTimeout(() => badge.classList.remove("show"), 1800);
    });
  }

  wireCopy(copyDiscordBtn, discordCopied, "callmr.apple");
  wireCopy(copyEmailBtn, emailCopied, "princemyshkinindisguise@gmail.com");
})();
