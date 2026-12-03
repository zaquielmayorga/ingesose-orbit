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

const sceneControl = document.querySelector('.scene-tabs');
const sceneButtons = [...sceneControl.querySelectorAll('button')];
const scenePhotos = [...document.querySelectorAll('[data-photo]')];

function chooseScene(active) {
  sceneButtons.forEach((button) => {
    const current = button === active;
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden = !current;
    button.setAttribute('aria-selected', String(current));
    button.tabIndex = current ? 0 : -1;
  });
  scenePhotos.forEach((photo) => {
    photo.classList.toggle('is-active', photo.dataset.photo === active.dataset.scene);
  });
}

sceneButtons.forEach((button) => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', button.id);
  panel.tabIndex = 0;
  button.addEventListener('click', () => chooseScene(button));
});

sceneControl.addEventListener('keydown', (event) => {
  const index = sceneButtons.indexOf(event.target);
  const last = sceneButtons.length - 1;
  let next;
  switch (event.key) {
    case 'ArrowRight': next = index === last ? 0 : index + 1; break;
    case 'ArrowLeft': next = index === 0 ? last : index - 1; break;
    case 'Home': next = 0; break;
    case 'End': next = last; break;
    default: return;
  }
  event.preventDefault();
  chooseScene(sceneButtons[next]);
  sceneButtons[next].focus();
});

sceneControl.hidden = false;
document.querySelector('.hero').classList.add('hero-enhanced');
