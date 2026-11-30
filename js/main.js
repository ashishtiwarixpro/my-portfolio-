/* ====== EDIT YOUR LINKS HERE ====== */
const CONFIG = {
  email: "ashishtiwarixpro@gmail.com",
  linkedin: "",        // e.g. "https://www.linkedin.com/in/your-id"
  github: "",          // e.g. "https://github.com/your-username"
  portfolioLive: "",   // live URL of Grox Support site
  attendanceLink: ""   // GitHub/live link of Smart Attendance app (optional)
};
/* ================================== */

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* external links: show only when filled */
function setLink(el, url) {
  if (!el) return;
  if (url) { el.href = url; }
  else if (el.closest("li")) { el.closest("li").hidden = true; }
  else { el.removeAttribute("href"); el.style.pointerEvents = "none"; }
}
setLink($("#linkedin"), CONFIG.linkedin);
setLink($("#github"), CONFIG.github);
const pp = $("#portfolioProject");
if (CONFIG.portfolioLive) { pp.href = CONFIG.portfolioLive; pp.target = "_blank"; pp.rel = "noopener"; } else { pp.href = "#contact"; }
const att = $(".sign");
if (CONFIG.attendanceLink) { att.href = CONFIG.attendanceLink; att.target = "_blank"; att.rel = "noopener"; }
$("#yr").textContent = new Date().getFullYear();

/* nav, progress */
const nav = $("#nav"), bar = $(".progress"), burger = $("#burger");
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  nav.classList.toggle("solid", y > 40);
}
addEventListener("scroll", onScroll, { passive: true }); onScroll();

function toggleMenu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  document.body.style.overflow = open ? "hidden" : "";
}
burger.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
$$("#menu a").forEach(a => a.addEventListener("click", () => toggleMenu(false)));
addEventListener("keydown", e => e.key === "Escape" && toggleMenu(false));

/* scroll reveal */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .15 });
$$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + "ms"; io.observe(el); });

/* count-up */
$$("[data-count]").forEach(el => {
  const end = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0;
  if (reduce) return;
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / 1200, 1), v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }, { threshold: 1 }).observe(el);
});

/* tilt on project cards (pointer devices only) */
if (!reduce && matchMedia("(hover:hover)").matches) {
  $$("[data-tilt]").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    });
    c.addEventListener("pointerleave", () => c.style.transform = "");
  });
}

/* hero canvas: dot network that reacts to pointer */
(function () {
  const cv = $("#net"), ctx = cv.getContext("2d");
  let w, h, dots = [], mx = -999, my = -999, raf, dpr = Math.min(devicePixelRatio || 1, 2);
  function init() {
    const r = cv.getBoundingClientRect(); w = r.width; h = r.height;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = w < 600 ? 34 : 44; dots = [];
    for (let x = gap / 2; x < w; x += gap) for (let y = gap / 2; y < h; y += gap)
      dots.push({ ox: x, oy: y, x, y, p: Math.random() * 6.28 });
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      const dx = d.ox - mx, dy = d.oy - my, dist = Math.hypot(dx, dy), f = Math.max(0, 1 - dist / 140);
      d.x += (d.ox + (dx / (dist || 1)) * f * 22 - d.x) * .12;
      d.y += (d.oy + (dy / (dist || 1)) * f * 22 - d.y) * .12;
      const tw = .5 + .5 * Math.sin(t / 900 + d.p);
      const a = .12 + tw * .16 + f * .7;
      ctx.fillStyle = f > .05 ? `rgba(246,201,43,${a})` : `rgba(160,235,200,${a * .8})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, 1.4 + f * 2.4, 0, 6.28); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }
  init();
  new ResizeObserver(init).observe(cv);
  const hero = cv.parentElement;
  hero.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  hero.addEventListener("pointerleave", () => { mx = my = -999; });
  if (reduce) { draw(0); cancelAnimationFrame(raf); return; }
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(draw); }).observe(hero);
})();

/* contact form -> opens the visitor's mail app */
$("#form").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, note = $("#note");
  let ok = true;
  ["name", "email", "msg"].forEach(n => {
    const el = f.elements[n], bad = !el.value.trim() || (n === "email" && !/^\S+@\S+\.\S+$/.test(el.value));
    el.classList.toggle("invalid", bad); if (bad) ok = false;
  });
  if (!ok) { note.style.color = "#ff9a9a"; note.textContent = "Please fill every field with a valid email."; return; }
  const body = `${f.msg.value}\n\nFrom: ${f.name.value} (${f.email.value})`;
  location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Portfolio message from " + f.name.value)}&body=${encodeURIComponent(body)}`;
  note.style.color = "#9be8b8"; note.textContent = "Opening your email app. Hit send there to reach me.";
  f.reset();
});
