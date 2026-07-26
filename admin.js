/* Panel administrativo: consulta y filtra los controles guardados en Supabase. */
const recordsBody = document.querySelector('#records-body');
const recordsCount = document.querySelector('#records-count');
const recordsEmpty = document.querySelector('#records-empty');
const client = window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.publishableKey);
let records = [];

document.querySelector('#admin-user').textContent = sessionStorage.getItem('pintupartes_usuario') || 'Administrativo 1';

function formatDate(date) {
  return date ? new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${date}T00:00:00`)) : '—';
}

function applyFilters() {
  const search = document.querySelector('#filter-search').value.trim().toLowerCase();
  const status = document.querySelector('#filter-status').value;
  const area = document.querySelector('#filter-area').value;
  const date = document.querySelector('#filter-date').value;
  const filtered = records.filter((record) => {
    const searchable = `${record.op || ''} ${record.producto || ''}`.toLowerCase();
    return (!search || searchable.includes(search)) && (!status || record.estado_inspeccion === status) && (!area || record.area_produccion === area) && (!date || record.fecha_inspeccion === date);
  });
  renderRecords(filtered);
}

function renderRecords(list) {
  recordsBody.innerHTML = list.map((record) => `<tr><td>${formatDate(record.fecha_inspeccion)}</td><td><strong>${record.op}</strong></td><td>${record.producto || '—'}</td><td>${record.area_produccion || '—'}</td><td>${record.operario || '—'}</td><td>${record.inspector || '—'}</td><td><span class="status-pill ${record.estado_inspeccion}">${record.estado_inspeccion === 'approved' ? 'Aprobado' : 'Rechazado'}</span></td></tr>`).join('');
  recordsCount.textContent = `${list.length} ${list.length === 1 ? 'registro' : 'registros'}`;
  recordsEmpty.hidden = list.length !== 0;
}

async function loadRecords() {
  const { data, error } = await client.from('inspecciones_calidad').select('*').order('creado_en', { ascending: false });
  if (error) { recordsCount.textContent = 'No fue posible cargar los registros.'; console.error(error); return; }
  records = data;
  applyFilters();
}

document.querySelectorAll('.filter-card input, .filter-card select').forEach((control) => control.addEventListener('input', applyFilters));
document.querySelector('#clear-filters').addEventListener('click', () => { document.querySelector('#filter-search').value = ''; document.querySelector('#filter-status').value = ''; document.querySelector('#filter-area').value = ''; document.querySelector('#filter-date').value = ''; applyFilters(); });
loadRecords();
