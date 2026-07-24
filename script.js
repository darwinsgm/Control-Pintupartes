const date = new Date();
const dateInput = document.querySelector('#date');
dateInput.value = date.toISOString().slice(0, 10);

document.body.classList.add('intro-open');

document.querySelector('#start-register').addEventListener('click', () => {
  const welcome = document.querySelector('#welcome-screen');
  welcome.classList.add('hidden');
  setTimeout(() => {
    document.body.classList.remove('intro-open');
  }, 300);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

function activateType(button) {
  const card = button.closest('.measurement-card');
  card.querySelector('.type-button.selected').classList.remove('selected');
  button.classList.add('selected');
  card.querySelectorAll('.unit').forEach(unit => unit.textContent = button.dataset.unit);
}

function addResult(card) {
  const grid = card.querySelector('.results-grid');
  const number = grid.children.length + 1;
  const unit = card.querySelector('.type-button.selected').dataset.unit;
  const label = document.createElement('label');
  label.className = 'field result-field';
  label.innerHTML = `Resultado ${number}<span class="input-wrap result-wrap"><input type="number" placeholder="Medido" step="0.01" inputmode="decimal" /><small class="unit">${unit}</small></span>`;
  grid.append(label);
  label.querySelector('input').focus();
}

document.querySelector('#measurement-list').addEventListener('click', event => {
  const button = event.target.closest('.type-button');
  if (button) activateType(button);
  const addButton = event.target.closest('.add-result');
  if (addButton) addResult(addButton.closest('.measurement-card'));
});

document.querySelector('.add-variable').addEventListener('click', () => {
  const list = document.querySelector('#measurement-list');
  const number = list.children.length + 1;
  const cota = list.firstElementChild.cloneNode(true);
  cota.querySelector('.cota-title').textContent = `Cota ${number}`;
  cota.querySelector('.type-options').setAttribute('aria-label', `Tipo de cota ${number}`);
  cota.querySelectorAll('input').forEach(input => input.value = '');
  const resultGrid = cota.querySelector('.results-grid');
  while (resultGrid.children.length > 2) resultGrid.lastElementChild.remove();
  resultGrid.querySelectorAll('.result-field').forEach((field, index) => {
    field.childNodes[0].textContent = `Resultado ${index + 1}`;
  });
  cota.querySelectorAll('.type-button').forEach((button, index) => button.classList.toggle('selected', index === 0));
  cota.querySelectorAll('.unit').forEach(unit => unit.textContent = 'mm');
  list.append(cota);
  cota.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

const toast = document.querySelector('#toast');
document.querySelector('.draft-button').addEventListener('click', () => {
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 2500);
});

document.querySelector('#quality-form').addEventListener('submit', event => {
  event.preventDefault();
  const success = document.querySelector('#success-screen');
  const welcome = document.querySelector('#welcome-screen');
  success.classList.add('visible');
  document.body.classList.add('intro-open');
  setTimeout(() => {
    success.classList.remove('visible');
    document.querySelector('#quality-form').reset();
    dateInput.value = date.toISOString().slice(0, 10);
    welcome.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, 1200);
});
