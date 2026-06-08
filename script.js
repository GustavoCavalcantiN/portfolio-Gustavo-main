/* ================================
   FUNDO — GRADE DE BOLINHAS VERMELHAS
   QUE SE AFASTAM DO MOUSE E VOLTAM
   (sem glow, sem bola, só os pontos)
================================ */
const canvas = document.getElementById('bg-canvas');
const ctx    = canvas.getContext('2d');

// ajuste aqui para deixar mais ou menos denso
const SPACING     = 12;   // distância entre bolinhas na grade
const DOT_RADIUS  = 1.4;  // tamanho de cada bolinha
const REPEL_DIST  = 40;  // raio de influência do mouse
const REPEL_STR   = 10;   // força máxima de afastamento (px)
const FRICTION    = 0.78; // atrito (quanto menor, mais rápido para)
const RETURN      = 0.09; // velocidade de retorno (0 a 1)

let dots   = [];
let mouseX = -9999;
let mouseY = -9999;

function resize() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  buildGrid();
}

function buildGrid() {
  dots = [];
  const cols = Math.ceil(canvas.width  / SPACING) + 1;
  const rows = Math.ceil(canvas.height / SPACING) + 1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dots.push({
        ox: c * SPACING,   // posição original X
        oy: r * SPACING,   // posição original Y
        x:  c * SPACING,   // posição atual X
        y:  r * SPACING,   // posição atual Y
        vx: 0,             // velocidade X
        vy: 0              // velocidade Y
      });
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const d of dots) {
    const dx   = d.x - mouseX;
    const dy   = d.y - mouseY;
    const dist = Math.hypot(dx, dy);

    if (dist < REPEL_DIST && dist > 0) {
      // empurra para longe do mouse
      const force  = (1 - dist / REPEL_DIST) * REPEL_STR;
      d.vx += (dx / dist) * force;
      d.vy += (dy / dist) * force;
    }

    // mola de retorno à posição original
    d.vx += (d.ox - d.x) * RETURN;
    d.vy += (d.oy - d.y) * RETURN;

    // atrito
    d.vx *= FRICTION;
    d.vy *= FRICTION;

    // aplica
    d.x += d.vx;
    d.y += d.vy;

    // desenha a bolinha — só vermelho, sem glow
    ctx.beginPath();
    ctx.arc(d.x, d.y, DOT_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(249, 115, 115, 0.65)';
    ctx.fill();
  }

  requestAnimationFrame(draw);
}

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

window.addEventListener('mouseleave', () => {
  mouseX = -9999;
  mouseY = -9999;
});

window.addEventListener('resize', resize);

resize();
draw();

/* ================================
   NAV LATERAL — SCROLL SUAVE
================================ */
const navLinks = document.querySelectorAll('.nav-link');

function scrollToSection(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 20;
  window.scrollTo({ top, behavior: 'smooth' });
}

navLinks.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-target');
    if (target) scrollToSection(target);
  });
});

/* NAV — ativo ao rolar */
function updateActiveNav() {
  const sections = document.querySelectorAll('.section[id]');
  let current    = null;

  const scrolledToBottom =
    window.scrollY + window.innerHeight >=
    document.documentElement.scrollHeight - 10;

  if (scrolledToBottom) {
    current = '#contact';
  } else {
    sections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 140 && rect.bottom >= 140) {
        current = `#${sec.id}`;
      }
    });
  }

  navLinks.forEach(btn => {
    btn.classList.toggle(
      'active',
      btn.getAttribute('data-target') === current
    );
  });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
updateActiveNav();

/* ================================
   SCROLL TOP
================================ */
const scrollTopBtn = document.getElementById('scroll-top');

if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 300);
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ================================
   FORMULÁRIO DE CONTATO
================================ */
const contactForm  = document.getElementById('contact-form');
const submitBtn    = document.getElementById('submit-btn');
const btnText      = document.getElementById('btn-text');
const btnLoading   = document.getElementById('btn-loading');
const formFeedback = document.getElementById('form-feedback');

if (contactForm) {
  contactForm.addEventListener('submit', e => {
    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !subject || !message) {
      e.preventDefault();
      if (formFeedback) {
        formFeedback.style.color = '#f97373';
        formFeedback.textContent = 'Preencha todos os campos antes de enviar.';
      }
      return;
    }

    if (submitBtn && btnText && btnLoading) {
      submitBtn.disabled       = true;
      btnText.style.display    = 'none';
      btnLoading.style.display = 'inline-flex';
    }
  });
}

/* ================================
   ANO NO FOOTER
================================ */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ================================
   AVATAR FALLBACK
================================ */
const avatarImg      = document.getElementById('avatar-img');
const avatarFallback = document.getElementById('avatar-fallback');

if (avatarImg) {
  avatarImg.addEventListener('error', () => {
    avatarImg.style.display = 'none';
    if (avatarFallback) avatarFallback.style.display = 'flex';
  });

  if (avatarImg.complete && avatarImg.naturalWidth === 0) {
    avatarImg.dispatchEvent(new Event('error'));
  }
}