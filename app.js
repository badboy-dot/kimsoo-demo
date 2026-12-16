document.documentElement.classList.add('js');
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const film = $('#film'), sound = $('#sound'), bar = $('#bar'), chapters = $$('.ch');

// upright screens get the film that was framed for them
const tall = matchMedia('(max-aspect-ratio:3/4)').matches, narrow = matchMedia('(max-width:760px)').matches;
film.poster = film.dataset.poster + (tall ? '-m.jpg' : '.jpg');
film.src = (tall ? film.dataset.tall : film.dataset.wide) + '.mp4';

function setSound(on) {
  film.muted = !on;
  sound.setAttribute('aria-pressed', on);
  film.volume = .8;
  if (on) film.play().catch(() => setSound(false));
}
$$('[data-enter]').forEach(b => b.onclick = () => {
  $('#gate').classList.add('gone');
  document.body.classList.remove('locked');
  film.currentTime = 0;
  film.play().catch(() => {});
  setSound(b.dataset.enter === 'son');
});
sound.onclick = () => setSound(film.muted);

(function tick() {
  const t = film.currentTime;
  chapters.forEach(c => c.classList.toggle('on', t >= +c.dataset.from && t < +c.dataset.to));
  if (film.duration) bar.style.transform = `scaleX(${t / film.duration})`;
  requestAnimationFrame(tick);
})();

addEventListener('scroll', () => $('#nav').classList.toggle('solid', scrollY > 60), { passive: true });

const menu = $('#menu'), burger = $('#burger');
const openMenu = v => { menu.classList.toggle('open', v); $('#nav').classList.toggle('open', v); document.body.classList.toggle('locked', v); burger.setAttribute('aria-expanded', v); $('#nav').classList.toggle('solid', v || scrollY > 60); };
burger.onclick = () => openMenu(!menu.classList.contains('open'));
menu.onclick = () => openMenu(false);

const img = $('#srvImg');
function pick(li) {
  if (li.classList.contains('on')) return;
  $$('#srvList li').forEach(x => x.classList.toggle('on', x === li));
  if (narrow) return setTimeout(() => li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 420);
  img.style.opacity = 0;
  setTimeout(() => { img.src = `assets/img/${li.dataset.img}.jpg`; img.style.opacity = 1; }, 350);
}
$$('#srvList li').forEach(li => ['mouseenter', 'click', 'focus'].forEach(e => li.addEventListener(e, () => pick(li))));

// on a phone each service opens with its own picture underneath
if (narrow) $$('#srvList li').forEach(li => li.insertAdjacentHTML('beforeend', `<img src="assets/img/${li.dataset.img}.jpg" alt="" loading="lazy">`));

// booking button that follows the thumb, out of the way over the film and the form
const cta = $('#cta');
const showCta = () => { const f = $('#rdv').getBoundingClientRect(); cta.classList.toggle('show', scrollY > innerHeight * .8 && (f.top > innerHeight * .8 || f.bottom < 0)); };
addEventListener('scroll', showCta, { passive: true });

function count(el) {
  const end = +el.dataset.count, start = performance.now();
  requestAnimationFrame(function step(now) {
    const p = Math.min((now - start) / 1600, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  });
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(count);
  io.unobserve(e.target);
}), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));

$$('[data-piece]').forEach(b => b.onclick = () => {
  $('#projet').value = 'Devis mobilier';
  $('#msg').value = `Je souhaite un devis pour : ${b.dataset.piece}.`;
  $('#rdv').scrollIntoView();
});
$('#form').onsubmit = e => { e.preventDefault(); $('#done').hidden = false; };
