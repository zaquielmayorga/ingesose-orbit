const picker = document.querySelector('.service-picker');
const groups = [...document.querySelectorAll('.service-group')];
const picks = [...picker.querySelectorAll('button')];

function showAudience(audience) {
  groups.forEach((group) => { group.hidden = group.id !== audience; });
  picks.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.audience === audience));
  });
}

function syncAudience() {
  const audience = window.location.hash.slice(1);
  if (groups.some((group) => group.id === audience)) {
    showAudience(audience);
  }
}

showAudience('empresas');
syncAudience();
picker.hidden = false;
window.addEventListener('hashchange', syncAudience);

picks.forEach((button) => {
  button.addEventListener('click', () => {
    const audience = button.dataset.audience;
    showAudience(audience);
    window.history.replaceState(null, '', '#' + audience);
  });
});

document.querySelectorAll('a[data-audience]').forEach((link) => {
  link.addEventListener('click', () => showAudience(link.dataset.audience));
});

const form = document.querySelector('#contact-form');
const contactStatus = document.querySelector('#contact-status');
const messageInput = form.elements.namedItem('mensaje');
form.hidden = false;

document.querySelectorAll('[data-interest]').forEach((link) => {
  link.addEventListener('click', () => {
    if (!messageInput.value.trim()) {
      messageInput.value = 'Me gustaría recibir información sobre ' + link.dataset.interest.toLocaleLowerCase('es') + '.';
    }
    const customer = form.elements.namedItem('tipo');
    if (!customer.value && link.closest('.service-group').id === 'empresas') {
      customer.value = 'Empresa';
    }
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const fields = [
    ['Nombre', 'nombre'],
    ['Correo electrónico', 'email'],
    ['Tipo de cliente', 'tipo'],
    ['Empresa', 'empresa'],
    ['Población', 'poblacion'],
  ];
  const body = fields.flatMap(([label, key]) => {
    const value = data.get(key).trim();
    return value ? [label + ': ' + value] : [];
  });
  body.push('', data.get('mensaje').trim());

  const subject = encodeURIComponent('Consulta desde la web de Ingesose');
  const message = encodeURIComponent(body.join('\r\n'));
  contactStatus.textContent = 'Si tu aplicación de correo no se abre, puedes escribir directamente a rsanchez@ingesose.com.';
  window.location.href = 'mailto:rsanchez@ingesose.com?subject=' + subject + '&body=' + message;
});


const journey = document.querySelector('.journey');
const track = journey.querySelector('.track');
const cards = [...track.children];
const images = cards.map(card => card.querySelector('img'));
const controls = journey.querySelector('.reel-controls');
const steps = [...controls.querySelectorAll('button')];
const meter = journey.querySelector('.meter i');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let pending = false;
let selected = -1;
const clamp = value => Math.min(1, Math.max(0, value));

function renderReel() {
  pending = false;
  if (!journey.classList.contains('driven')) return;
  const span = Math.max(1, journey.offsetHeight - journey.querySelector('.journey-pin').offsetHeight);
  const positionInStage = clamp(-journey.getBoundingClientRect().top / span);
  // Hold each photograph long enough for its caption to be read.
  const easeLeg = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const progress = (easeLeg((positionInStage - .12) / .25) +
                    easeLeg((positionInStage - .59) / .25)) / 2;
  const distance = cards[cards.length - 1].offsetLeft - cards[0].offsetLeft;
  track.style.transform = 'translate3d(' + (-progress * distance) + 'px,0,0)';
  const position = progress * (cards.length - 1);
  images.forEach((image, index) => {
    const offset = Math.max(-1, Math.min(1, index - position));
    image.style.transform = 'scale(1.08) translateX(' + (-offset * 2.8) + '%)';
    cards[index].style.opacity = String(1 - Math.abs(offset) * .32);
  });
  const active = Math.round(position);
  if (active !== selected) {
    selected = active;
    steps.forEach((step, index) => {
      if (index === active) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
  }
  meter.style.transform = 'scaleX(' + ((position + 1) / cards.length) + ')';
}

function requestReel() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(renderReel);
  }
}

function configureReel() {
  // On compact landscape screens, let the photos flow so no caption is clipped.
  const enabled = !motion.matches && innerHeight >= 665 && innerWidth >= 350;
  journey.classList.toggle('driven', enabled);
  controls.hidden = !enabled;
  if (!enabled) {
    track.style.removeProperty('transform');
    images.forEach(image => image.style.removeProperty('transform'));
    cards.forEach(card => card.style.removeProperty('opacity'));
  }
  requestReel();
}

steps.forEach((step, index) => {
  step.addEventListener('click', () => {
    const span = journey.offsetHeight - journey.querySelector('.journey-pin').offsetHeight;
    const target = (.04 + .92 * index / (cards.length - 1)) * span;
    window.scrollBy({top: journey.getBoundingClientRect().top + target, behavior: 'instant'});
  });
});
motion.addEventListener('change', configureReel);
window.addEventListener('resize', configureReel);
window.addEventListener('scroll', requestReel, {passive: true});
configureReel();
