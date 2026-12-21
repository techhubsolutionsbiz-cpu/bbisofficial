const SCHOOL_EMAIL = "bluebearsch@gmail.com";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

/* Header state */
const header = document.querySelector("[data-header]");
const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* Mobile menu */
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
function setMenu(open) {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  navigation.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
}
menuButton?.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
navigation?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* Scroll reveal with stagger */
const reveals = document.querySelectorAll(".reveal, .life-feature");
document.querySelectorAll(".hero .reveal").forEach((el, i) => el.style.setProperty("--d", `${200 + i * 140}ms`));
[".highlights-grid", ".program-grid", ".steps", ".life-list", ".contact-cards"].forEach((sel) => {
  document.querySelectorAll(`${sel} > .reveal`).forEach((el, i) => el.style.setProperty("--d", `${i * 110}ms`));
});
if (reduceMotion || !("IntersectionObserver" in window)) {
  reveals.forEach((el) => el.classList.add("is-visible"));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  reveals.forEach((el) => io.observe(el));
}

/* Hero parallax */
const heroImg = document.querySelector("[data-parallax]");
if (heroImg && !reduceMotion) {
  const media = heroImg.parentElement;
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = Math.min(window.scrollY, window.innerHeight);
      media.style.transform = `translate3d(0, ${y * 0.25}px, 0)`;
      ticking = false;
    });
  }, { passive: true });
}

/* Active nav link */
const links = [...document.querySelectorAll(".nav-links a:not(.nav-cta)")];
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["home", "academics", "admissions", "campus-life", "contact"].forEach((id) => {
    const s = document.getElementById(id);
    if (s) spy.observe(s);
  });
}

/* Program card prefill */
document.querySelectorAll("[data-program]").forEach((link) => {
  link.addEventListener("click", () => {
    const select = document.querySelector("#program-choice");
    if (select) select.value = link.dataset.program;
  });
});

/* Forms */
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validateField(field) {
  const wrap = field.closest(".field");
  const err = wrap?.querySelector(".error");
  let msg = "";
  const value = field.value.trim();
  if (field.required && !value) msg = "This field is required.";
  else if (field.type === "email" && !emailPattern.test(value)) msg = "Please enter a valid email address.";
  wrap?.classList.toggle("invalid", Boolean(msg));
  field.setAttribute("aria-invalid", msg ? "true" : "false");
  if (err) err.textContent = msg;
  return !msg;
}

document.querySelectorAll(".web3-form").forEach((form) => {
  const fields = form.querySelectorAll(".field input, .field select, .field textarea");
  fields.forEach((f) => {
    f.addEventListener("blur", () => { if (f.value) validateField(f); });
    f.addEventListener("input", () => { if (f.closest(".field")?.classList.contains("invalid")) validateField(f); });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    let firstBad = null;
    fields.forEach((f) => { if (!validateField(f) && !firstBad) firstBad = f; });
    if (firstBad) { firstBad.focus(); return; }

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const notice = form.querySelector(".form-notice");
    const submitBtn = form.querySelector('button[type="submit"]');

    if (submitBtn) submitBtn.disabled = true;
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || `HTTP ${response.status}`);
      notice.textContent = form.dataset.formKind === "admissions"
        ? `Thank you, ${name}. Your admissions inquiry has been sent and our admissions team will contact you soon.`
        : `Thank you, ${name}. Your message has been sent and our school office will reply soon.`;
      form.reset();
    } catch {
      notice.textContent = `Sorry, we could not send your submission right now. Please try again or contact us at ${SCHOOL_EMAIL} or 0204 149 139.`;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      notice.classList.add("is-visible");
      notice.focus({ preventScroll: true });
    }
  });
});

const year = document.querySelector("#current-year");
if (year) year.textContent = new Date().getFullYear();
