/**
 * Interacciones del formulario de control de calidad.
 * Este archivo se carga únicamente en registro.html.
 */

const form = document.querySelector('#quality-form');
const dateInput = document.querySelector('#date');
const measurementList = document.querySelector('#measurement-list');
const successScreen = document.querySelector('#success-screen');
const toast = document.querySelector('#toast');
const supabase = window.supabase.createClient(
  window.SUPABASE_CONFIG.url,
  window.SUPABASE_CONFIG.publishableKey,
);

// Establece la fecha actual cada vez que se abre un registro.
dateInput.value = new Date().toISOString().slice(0, 10);

/** Actualiza el tipo de cota y sus unidades dentro de una tarjeta. */
function selectMeasurementType(button) {
  const card = button.closest('.measurement-card');
  const currentType = card.querySelector('.type-button.selected');

  currentType.classList.remove('selected');
  button.classList.add('selected');

  card.querySelectorAll('.unit').forEach((unit) => {
    unit.textContent = button.dataset.unit;
  });
}

/** Crea un campo de resultado adicional para una cota existente. */
function addResult(card) {
  const resultsGrid = card.querySelector('.results-grid');
  const resultNumber = resultsGrid.children.length + 1;
  const unit = card.querySelector('.type-button.selected').dataset.unit;
  const resultField = document.createElement('label');

  resultField.className = 'field result-field';
  resultField.innerHTML = `
    Resultado ${resultNumber}
    <span class="input-wrap result-wrap">
      <input type="number" placeholder="Medido" step="0.01" inputmode="decimal" />
      <small class="unit">${unit}</small>
    </span>
  `;

  resultsGrid.append(resultField);
  resultField.querySelector('input').focus();
}

/**
 * Restaura una tarjeta clonada para que empiece con dos resultados vacíos,
 * longitud en milímetros y el número de cota correspondiente.
 */
function prepareNewMeasurementCard(card, number) {
  card.querySelector('.cota-title').textContent = `Cota ${number}`;
  card.querySelector('.type-options').setAttribute('aria-label', `Tipo de cota ${number}`);
  card.querySelectorAll('input').forEach((input) => {
    input.value = '';
  });

  const resultsGrid = card.querySelector('.results-grid');
  while (resultsGrid.children.length > 2) {
    resultsGrid.lastElementChild.remove();
  }

  resultsGrid.querySelectorAll('.result-field').forEach((field, index) => {
    field.childNodes[0].textContent = `Resultado ${index + 1}`;
  });

  card.querySelectorAll('.type-button').forEach((button, index) => {
    button.classList.toggle('selected', index === 0);
  });

  card.querySelectorAll('.unit').forEach((unit) => {
    unit.textContent = 'mm';
  });
}

// Un único listener controla los botones de cada tarjeta, incluso las nuevas.
measurementList.addEventListener('click', (event) => {
  const typeButton = event.target.closest('.type-button');
  const addResultButton = event.target.closest('.add-result');

  if (typeButton) {
    selectMeasurementType(typeButton);
  }

  if (addResultButton) {
    addResult(addResultButton.closest('.measurement-card'));
  }
});

// Duplica la primera cota como plantilla para mantener el diseño consistente.
document.querySelector('.add-variable').addEventListener('click', () => {
  const number = measurementList.children.length + 1;
  const card = measurementList.firstElementChild.cloneNode(true);

  prepareNewMeasurementCard(card, number);
  measurementList.append(card);
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// El borrador es visual por ahora; la conexión a base de datos se hará después.
document.querySelector('.draft-button').addEventListener('click', () => {
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 2500);
});

/** Convierte todas las cotas del formulario a filas para PostgreSQL. */
function buildMeasurements(inspectionId) {
  const measurements = [];
  const results = [];

  measurementList.querySelectorAll('.measurement-card').forEach((card, index) => {
    const measurementId = crypto.randomUUID();
    const selectedType = card.querySelector('.type-button.selected');
    const nominalValue = card.querySelector('.nominal-field input').value;

    measurements.push({
      id: measurementId,
      inspeccion_id: inspectionId,
      posicion: index + 1,
      tipo_cota: selectedType.dataset.type,
      valor_nominal: nominalValue || null,
      unidad: selectedType.dataset.unit,
    });

    card.querySelectorAll('.results-grid input').forEach((input, resultIndex) => {
      if (input.value) {
        results.push({
          id: crypto.randomUUID(),
          cota_id: measurementId,
          posicion: resultIndex + 1,
          valor_resultado: input.value,
        });
      }
    });
  });

  return { measurements, results };
}

/** Guarda la inspección y todas sus cotas en Supabase. */
async function saveInspection() {
  const inspectionId = crypto.randomUUID();
  const { measurements, results } = buildMeasurements(inspectionId);
  const status = form.querySelector('input[name="status"]:checked').value;

  const inspection = {
    id: inspectionId,
    fecha_inspeccion: dateInput.value,
    op: document.querySelector('#op').value.trim(),
    area_produccion: document.querySelector('#area').value || null,
    producto: document.querySelector('#producto').value.trim() || null,
    proceso: document.querySelector('#proceso').value || null,
    operario: document.querySelector('#operario').value.trim() || null,
    inspector: sessionStorage.getItem('pintupartes_usuario') || 'Inspector 1',
    estado_inspeccion: status,
    observaciones: document.querySelector('#observaciones').value.trim() || null,
  };

  const { error: inspectionError } = await supabase
    .from('inspecciones_calidad')
    .insert(inspection);

  if (inspectionError) throw inspectionError;

  if (measurements.length) {
    const { error: measurementsError } = await supabase
      .from('cotas_inspeccion')
      .insert(measurements);

    if (measurementsError) throw measurementsError;
  }

  if (results.length) {
    const { error: resultsError } = await supabase
      .from('resultados_cota')
      .insert(results);

    if (resultsError) throw resultsError;
  }
}

// Guarda en la nube. Si hay un problema, conserva el formulario para corregirlo.
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submitButton = form.querySelector('.primary-button');

  submitButton.disabled = true;
  submitButton.textContent = 'Guardando…';

  try {
    await saveInspection();
    successScreen.classList.add('visible');

    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1200);
  } catch (error) {
    console.error('No fue posible guardar la inspección:', error);
    toast.textContent = 'No se pudo guardar. Revisa los datos e inténtalo de nuevo.';
    toast.classList.add('visible');
    setTimeout(() => toast.classList.remove('visible'), 3500);
    submitButton.disabled = false;
    submitButton.innerHTML = 'Registrar control <span>→</span>';
  }
});
