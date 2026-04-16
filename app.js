// ── ESTADO DE LA APP ──
// Aquí viven todos los datos. Un array de objetos, cada uno es un destino.
let destinations = JSON.parse(localStorage.getItem('colombia-destinations')) || [];
let currentFilter = 'all';
let currentRegion = 'all';

// ── NOMBRES DE REGIONES ──
const regionNames = {
  andina: '🏔️ Andina',
  caribe: '🌊 Caribe',
  amazonia: '🌿 Amazonía',
  pacifico: '🐋 Pacífico',
  orinoquia: '🌾 Orinoquía',
  insular: '🏝️ Insular'
};

// ── REFERENCIAS AL DOM ──
// getElementById busca el elemento HTML por su id
const input = document.getElementById('destination-input');
const select = document.getElementById('region-select');
const addBtn = document.getElementById('add-btn');
const list = document.getElementById('destinations-list');
const emptyState = document.getElementById('empty-state');
const totalCount = document.getElementById('total-count');
const pendingCount = document.getElementById('pending-count');
const clearVisited = document.getElementById('clear-visited');

// ── GUARDAR EN LOCALSTORAGE ──
// Cada vez que cambia el estado, guardamos en el navegador
function save() {
  localStorage.setItem('colombia-destinations', JSON.stringify(destinations));
}

// ── AÑADIR DESTINO ──
function addDestination() {
  const name = input.value.trim();
  const region = select.value;

  // Validación — no añadir si falta nombre o región
  if (!name || !region) {
    input.style.borderColor = '#ef4444';
    setTimeout(() => input.style.borderColor = '', 1000);
    return;
  }

  // Crear objeto destino
  const destination = {
    id: Date.now(), // ID único basado en timestamp
    name,
    region,
    visited: false,
    createdAt: new Date().toLocaleDateString('es-CO')
  };

  destinations.unshift(destination); // unshift añade al inicio del array
  save();
  render();

  // Limpiar formulario
  input.value = '';
  select.value = '';
  input.focus();
}

// ── MARCAR COMO VISITADO ──
function toggleVisited(id) {
  destinations = destinations.map(d =>
    d.id === id ? { ...d, visited: !d.visited } : d
  );
  save();
  render();
}

// ── ELIMINAR DESTINO ──
function deleteDestination(id) {
  destinations = destinations.filter(d => d.id !== id);
  save();
  render();
}

// ── LIMPIAR VISITADOS ──
function clearVisitedDestinations() {
  destinations = destinations.filter(d => !d.visited);
  save();
  render();
}

// ── FILTRAR DESTINOS ──
function getFiltered() {
  return destinations.filter(d => {
    const matchStatus =
      currentFilter === 'all' ||
      (currentFilter === 'pending' && !d.visited) ||
      (currentFilter === 'visited' && d.visited);

    const matchRegion =
      currentRegion === 'all' || d.region === currentRegion;

    return matchStatus && matchRegion;
  });
}

// ── RENDERIZAR LA LISTA ──
// Esta función dibuja todos los destinos en el HTML
function render() {
  const filtered = getFiltered();

  // Actualizar contadores
  totalCount.textContent = destinations.length;
  pendingCount.textContent = destinations.filter(d => !d.visited).length;

  // Mostrar/ocultar empty state
  emptyState.style.display = filtered.length === 0 ? 'flex' : 'none';

  // Limpiar lista y redibujar
  list.innerHTML = '';

  filtered.forEach(d => {
    const li = document.createElement('li');
    li.className = `destination-item ${d.visited ? 'visited' : ''}`;

    // innerHTML construye el HTML de cada item
    li.innerHTML = `
      <button class="check-btn" onclick="toggleVisited(${d.id})">
        ${d.visited ? '✓' : ''}
      </button>
      <div class="destination-info">
        <div class="destination-name">${d.name}</div>
        <div class="destination-region">Añadido el ${d.createdAt}</div>
      </div>
      <span class="region-badge region-${d.region}">
        ${regionNames[d.region]}
      </span>
      <button class="delete-btn" onclick="deleteDestination(${d.id})">✕</button>
    `;

    list.appendChild(li);
  });
}

// ── EVENTOS ──
// Escuchar el click del botón añadir
addBtn.addEventListener('click', addDestination);

// Escuchar la tecla Enter en el input
input.addEventListener('keydown', e => {
  if (e.key === 'Enter') addDestination();
});

// Filtros de estado
document.querySelectorAll('[data-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

// Filtros de región
document.querySelectorAll('[data-region]').forEach(btn => {
  btn.addEventListener('click', () => {
    currentRegion = btn.dataset.region;
    document.querySelectorAll('[data-region]').forEach(b => b.classList.remove('active-region'));
    btn.classList.add('active-region');
    render();
  });
});

// Botón limpiar visitados
clearVisited.addEventListener('click', clearVisitedDestinations);

// ── INICIAR APP ──
render();