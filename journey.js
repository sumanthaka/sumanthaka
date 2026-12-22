// Draws one line down the journey, with a small loop between stops, and lights it as you scroll.
(() => {
  const home = document.getElementById('journey'), trail = document.getElementById('trail');
  const [faint, lit] = trail.querySelectorAll('path'), lamps = trail.querySelectorAll('circle');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let total = 0, table = [], at = 0, raf = 0;

  function lay() {
    const box = home.getBoundingClientRect(), small = innerWidth <= 832;
    const x = small ? 22 : box.width / 2, stops = [...home.querySelectorAll('.stop')].map((s) => s.getBoundingClientRect());
    let y = stops[0].top - box.top - (small ? 20 : 90), d = `M${x} ${y}`;
    stops.forEach((s, i) => {
      const top = s.top - box.top, end = s.bottom - box.top, side = i % 2 ? -1 : 1, sway = small ? 5 : 26;
      d += ` C${x + side * sway} ${top + (end - top) * .3} ${x - side * sway} ${top + (end - top) * .7} ${x} ${end + 10}`;
      if (!stops[i + 1]) return;
      const next = stops[i + 1].top - box.top, mid = (end + next) / 2, r = small ? 9 : 44;
      // a hand-drawn loop in the gap
      d += ` C${x} ${mid - r} ${x + side * r * 2.6} ${mid + r * 1.5} ${x + side * r * 2.4} ${mid - r * .2} C${x + side * r * 2.2} ${mid - r * 1.6} ${x} ${mid - r * .2} ${x} ${next - 10}`;
    });
    d += ` L${x} ${box.height - 40}`;
    faint.setAttribute('d', d); lit.setAttribute('d', d);
    total = lit.getTotalLength(); lit.style.strokeDasharray = total;
    let deepest = 0; table = [];
    for (let l = 0; l <= total; l += 12) { deepest = Math.max(deepest, lit.getPointAtLength(l).y); table.push(deepest); }
    aim();
  }
  function goal() {
    const y = innerHeight * .62 - home.getBoundingClientRect().top;
    let a = 0, b = table.length - 1;
    while (a < b) { const m = (a + b) >> 1; table[m] < y ? a = m + 1 : b = m; }
    return Math.min(a * 12, total);
  }
  function step() {
    raf = 0;
    const to = goal(); at += (to - at) * (still ? 1 : .14);
    if (Math.abs(to - at) < .5) at = to;
    lit.style.strokeDashoffset = total - at;
    const p = lit.getPointAtLength(at);
    lamps.forEach((c) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); });
    const k = total ? at / total : 0, mix = (a, b) => Math.round(a + (b - a) * k); // night lifting
    document.documentElement.style.setProperty('--bg', `rgb(${mix(15, 45)} ${mix(34, 68)} ${mix(41, 84)})`);
    if (at !== to) aim(); // sleeps as soon as the line has caught up
  }
  const aim = () => { raf ||= requestAnimationFrame(step); };
  // Illustrations move only while they can be seen.
  const seen = new IntersectionObserver((all) => all.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)), { threshold: .35 });
  home.querySelectorAll('.art').forEach((a) => seen.observe(a));
  addEventListener('scroll', aim, { passive: true });
  new ResizeObserver(lay).observe(home);
})();
