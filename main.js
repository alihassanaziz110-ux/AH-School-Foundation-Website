(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 0. Scroll Progress Bar + Transparent Header Scroll State + ScrollSpy
  const progress = document.createElement("div");
  progress.id = "scroll-progress";
  document.body.prepend(progress);

  const siteHeader = document.querySelector("header");
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const sections = [];
  navLinks.forEach(function (link) {
    const target = document.querySelector(link.getAttribute("href"));
    if (target) sections.push({ link: link, target: target });
  });

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight > 0) {
      progress.style.width = Math.min(100, (scrollTop / docHeight) * 100).toFixed(2) + "%";
    }
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 24);
    }
    const triggerY = scrollTop + 140;
    let current = null;
    sections.forEach(function (item) {
      if (item.target.offsetTop <= triggerY) current = item.link;
    });
    navLinks.forEach(function (l) {
      l.classList.toggle("is-active", l === current);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 1. 3D Mouse-Interactive Hero Crest Card
  const hero = document.querySelector(".hero");
  const crestCard = document.getElementById("hero-crest");
  if (hero && crestCard && !reducedMotion) {
    hero.addEventListener("mousemove", function (e) {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      crestCard.style.animation = "none";
      crestCard.style.transform =
        "rotateY(" + (x * 22).toFixed(2) + "deg) rotateX(" + (-y * 16).toFixed(2) + "deg) scale(1.02)";
    });
    hero.addEventListener("mouseleave", function () {
      crestCard.style.animation = "";
      crestCard.style.transform = "";
    });
  }

  // 2. 3D Tilt Cards
  if (!reducedMotion) {
    document.querySelectorAll(".tilt-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          "perspective(950px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 7).toFixed(2) + "deg) translateY(-5px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  // 3. Scroll-Triggered Reveal Animations (Sections + Staggered Cards)
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length > 0 && "IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // 4. Campus Photo Slider with Ken Burns Active Class
  const slider = document.querySelector(".slider-wrap");
  const track = document.querySelector(".slides-track");
  const slides = document.querySelectorAll(".slide");
  const dotsContainer = document.querySelector(".slider-dots");
  const prevBtn = document.querySelector(".slider-prev");
  const nextBtn = document.querySelector(".slider-next");

  if (slider && track && slides.length > 0 && dotsContainer) {
    let index = 0;
    let timer = null;

    slides[0].classList.add("is-active");
    slides.forEach(function (_, i) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slider-dot" + (i === 0 ? " active" : "");
      dot.setAttribute("aria-label", "Slide " + (i + 1));
      dot.addEventListener("click", function () {
        goTo(i);
      });
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll(".slider-dot");

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      slides.forEach(function (s, idx) {
        s.classList.toggle("is-active", idx === index);
      });
      dots.forEach(function (d, idx) {
        d.classList.toggle("active", idx === index);
      });
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(function () {
        goTo(index + 1);
      }, 4500);
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); });

    slider.addEventListener("mouseenter", stopAuto);
    slider.addEventListener("mouseleave", startAuto);
    startAuto();
  }

  // 5. Campus Network Filter Tabs
  const filterTabs = document.querySelectorAll(".filter-tab");
  const campusCards = document.querySelectorAll("[data-region]");
  if (filterTabs.length > 0 && campusCards.length > 0) {
    filterTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const region = tab.getAttribute("data-filter");
        filterTabs.forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        campusCards.forEach(function (card) {
          const match = region === "all" || card.getAttribute("data-region") === region;
          card.style.display = match ? "" : "none";
        });
      });
    });
  }

  // 6. Email Helper (FormSubmit.co AJAX + mailto fallback)
  function sendToSchoolEmail(subject, dataObj, onDone) {
    const bodyLines = [];
    Object.keys(dataObj).forEach(function (k) {
      bodyLines.push(k + ": " + dataObj[k]);
    });

    fetch("https://formsubmit.co/ajax/ahschool512@gmail.com", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.assign({ _subject: subject, _captcha: "false" }, dataObj))
    })
      .then(function (res) {
        if (!res.ok) throw new Error("Submit failed");
        return res.json();
      })
      .then(function () {
        onDone(true);
      })
      .catch(function () {
        window.location.href =
          "mailto:ahschool512@gmail.com?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(bodyLines.join("\n"));
        onDone(false);
      });
  }

  // 7. Quick Contact Form
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const status = document.getElementById("contact-status");
      const formData = new FormData(contactForm);
      if (btn) btn.disabled = true;

      sendToSchoolEmail(
        "New Contact Inquiry — AH School",
        {
          Name: formData.get("name") || "",
          Contact: formData.get("contact") || "",
          Message: formData.get("message") || ""
        },
        function () {
          if (btn) btn.disabled = false;
          if (status) {
            status.textContent =
              contactForm.getAttribute("data-success") ||
              "Thank you! Your inquiry has been sent to ahschool512@gmail.com.";
            status.hidden = false;
          }
          contactForm.reset();
        }
      );
    });
  }

  // 8. Admission Form
  const admissionForm = document.getElementById("admission-form");
  if (admissionForm) {
    admissionForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const err = document.getElementById("error-msg");
      if (!admissionForm.checkValidity()) {
        if (err) {
          err.textContent =
            admissionForm.getAttribute("data-error") ||
            "Check every field and the consent box, then submit again.";
          err.hidden = false;
        }
        return;
      }
      if (err) err.hidden = true;

      const btn = admissionForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      const formData = new FormData(admissionForm);
      const genderSelect = admissionForm.querySelector('select[name="gender"]');
      const levelSelect = admissionForm.querySelector('select[name="level"]');
      const ref = "AH-" + Math.random().toString(36).substring(2, 8).toUpperCase();

      sendToSchoolEmail(
        "New Admission Application (" + ref + ") — AH School",
        {
          Reference: ref,
          Wing: formData.get("campus") || "",
          StudentName: formData.get("studentName") || "",
          DateOfBirth: formData.get("dob") || "",
          Gender: genderSelect ? genderSelect.options[genderSelect.selectedIndex].text : "",
          ApplyingClass: levelSelect ? levelSelect.options[levelSelect.selectedIndex].text : "",
          PreviousSchool: formData.get("previousSchool") || "N/A",
          GuardianName: formData.get("guardian") || "",
          ContactNumber: formData.get("phone") || "",
          Email: formData.get("email") || "",
          Address: formData.get("address") || ""
        },
        function () {
          const main = document.getElementById("content");
          const okText =
            admissionForm.getAttribute("data-ok") ||
            "Application sent to ahschool512@gmail.com. Keep this reference number:";
          const backHref = admissionForm.getAttribute("data-back-href") || "index.html";
          const backText = admissionForm.getAttribute("data-back-text") || "Back to home";
          if (main) {
            main.innerHTML =
              '<div class="status-box" role="status">' +
              "<p>" + okText + "</p>" +
              '<h2 dir="ltr">' + ref + "</h2>" +
              '<p><a class="btn" href="' + backHref + '">' + backText + "</a></p>" +
              "</div>";
          }
        }
      );
    });
  }
})();
