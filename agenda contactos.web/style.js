/* ══════════════════════════════════════
   NEXUS — Agenda de Contactos
   app.js
   ══════════════════════════════════════ */

/* ══ 1. DATOS EN MEMORIA ══ */
let allContacts = [];

/* ══ 2. PALETA DE AVATARES ══ */
const palettes = [
  ['#6C63FF', '#A78BFA'],
  ['#EC4899', '#F472B6'],
  ['#10B981', '#34D399'],
  ['#F59E0B', '#FCD34D'],
  ['#3B82F6', '#93C5FD'],
  ['#EF4444', '#F87171'],
  ['#8B5CF6', '#C4B5FD'],
  ['#14B8A6', '#5EEAD4'],
  ['#F97316', '#FED7AA'],
  ['#06B6D4', '#67E8F9'],
];

function avatarStyle(nombre) {
  const code = (nombre || 'A').charCodeAt(0);
  const [a, b] = palettes[code % palettes.length];
  return `background: linear-gradient(135deg, ${a}, ${b}); color: #fff;`;
}

function initials(nombre, apellido) {
  return ((nombre?.[0] || '') + (apellido?.[0] || '')).toUpperCase() || '?';
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ══ 3. RENDERIZAR CONTACTOS ══ */
function renderContacts(list) {
  const container = document.getElementById('contactList');
  container.innerHTML = '';
  document.getElementById('statVisible').textContent = list.length;

  if (!list.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="big-icon">🔭</div>
        <p>No se encontraron contactos.</p>
      </div>`;
    return;
  }

  list.forEach((contacto, index) => {
    const card = document.createElement('div');
    card.className = 'contact-card';
    card.style.animationDelay = `${Math.min(index * 40, 400)}ms`;
    const ini = initials(contacto.nombre, contacto.apellido);
    card.innerHTML = `
      <div class="avatar" style="${avatarStyle(contacto.nombre)}">${ini}</div>
      <div class="contact-info">
        <div class="contact-name">${esc(contacto.nombre)} ${esc(contacto.apellido)}</div>
        <div class="contact-phone">
          <svg width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M22 16.92v3a2 2 0 01-2.18 2A19.79 19.79 0 013.09 5.18 2 2 0 015.09 3h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L9.09 10.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 17.92z"/>
          </svg>
          ${esc(contacto.telefono)}
        </div>
      </div>`;
    container.appendChild(card);
  });
}

/* ══ 4. FILTRAR ══ */
function filterContacts() {
  const query = document.getElementById('searchInput').value.toLowerCase();
  const filtered = allContacts.filter(c =>
    `${c.nombre} ${c.apellido} ${c.telefono}`.toLowerCase().includes(query)
  );
  renderContacts(filtered);
}

/* ══ 5. VISTA PREVIA ══ */
function updatePreview() {
  const nombre   = document.getElementById('fNombre').value.trim();
  const apellido = document.getElementById('fApellido').value.trim();
  const telefono = document.getElementById('fTelefono').value.trim();

  const avatar = document.getElementById('prevAvatar');
  avatar.textContent   = initials(nombre, apellido) || '?';
  avatar.style.cssText = avatarStyle(nombre || 'A');

  document.getElementById('prevName').textContent  = (nombre || 'Nombre') + ' ' + (apellido || 'Apellido');
  document.getElementById('prevPhone').textContent = telefono || 'Teléfono';
}

/* ══ 6. CARGAR CONTACTOS (GET) ══ */
async function loadContacts() {
  try {
    /* ── Producción: descomentar para usar la API real ──
    const response = await fetch('http://www.raydelto.org/agenda.php');
    allContacts = await response.json();
    */

    // Demo: simula latencia de red
    await new Promise(resolve => setTimeout(resolve, 900));
    allContacts = getSampleContacts();

    document.getElementById('statTotal').textContent = allContacts.length;
    filterContacts();

  } catch (error) {
    console.error('Error al cargar contactos:', error);
    document.getElementById('contactList').innerHTML = `
      <div class="empty-state">
        <div class="big-icon">⚠️</div>
        <p>No se pudo conectar al servidor.</p>
      </div>`;
  }
}

/* ══ 7. GUARDAR CONTACTO (POST) ══ */
async function saveContact() {
  const nombre   = document.getElementById('fNombre').value.trim();
  const apellido = document.getElementById('fApellido').value.trim();
  const telefono = document.getElementById('fTelefono').value.trim();

  // Validación
  const campos = [
    { inputId: 'fNombre',   errorId: 'eNombre',   valor: nombre },
    { inputId: 'fApellido', errorId: 'eApellido', valor: apellido },
    { inputId: 'fTelefono', errorId: 'eTelefono', valor: telefono },
  ];

  let valido = true;
  campos.forEach(({ inputId, errorId, valor }) => {
    const inp = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (!valor) {
      inp.classList.add('error');
      err.classList.add('show');
      valido = false;
    } else {
      inp.classList.remove('error');
      err.classList.remove('show');
    }
  });

  if (!valido) return;

  // Estado de carga
  const btn = document.getElementById('btnSave');
  const btnInner = document.getElementById('btnInner');
  btn.disabled = true;
  btnInner.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
         style="animation: spin .8s linear infinite">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83
               M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
    </svg> Guardando…`;

  try {
    /* ── Producción: descomentar para usar la API real ──
    await fetch('http://www.raydelto.org/agenda.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, apellido, telefono })
    });
    */

    // Demo: simula latencia
    await new Promise(resolve => setTimeout(resolve, 800));

    // Agregar al inicio de la lista
    allContacts.unshift({ nombre, apellido, telefono });
    document.getElementById('statTotal').textContent = allContacts.length;
    filterContacts();

    // Limpiar formulario
    document.getElementById('fNombre').value   = '';
    document.getElementById('fApellido').value = '';
    document.getElementById('fTelefono').value = '';
    updatePreview();

    showToast('✓ Contacto guardado con éxito', 'success');

  } catch (error) {
    console.error('Error al guardar:', error);
    showToast('✕ Error al guardar el contacto', 'error');

  } finally {
    btn.disabled = false;
    btnInner.innerHTML = `
      <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        <path d="M12 5v14M5 12h14"/>
      </svg>
      Guardar contacto`;
  }
}

/* ══ 8. TOAST ══ */
function showToast(mensaje, tipo) {
  const toast = document.getElementById('toast');
  toast.textContent = mensaje;
  toast.className = `show ${tipo}`;
  setTimeout(() => { toast.className = ''; }, 3200);
}

/* ══ 9. DATOS DE MUESTRA ══ */
function getSampleContacts() {
  return [
    { nombre: 'Ana',       apellido: 'Martínez',  telefono: '809-555-0101' },
    { nombre: 'Carlos',    apellido: 'Rodríguez', telefono: '809-555-0202' },
    { nombre: 'Sofía',     apellido: 'Peña',      telefono: '849-555-0303' },
    { nombre: 'Miguel',    apellido: 'González',  telefono: '829-555-0404' },
    { nombre: 'Valentina', apellido: 'Torres',    telefono: '809-555-0505' },
    { nombre: 'Luis',      apellido: 'Herrera',   telefono: '849-555-0606' },
    { nombre: 'Isabella',  apellido: 'Díaz',      telefono: '829-555-0707' },
    { nombre: 'Jorge',     apellido: 'Vargas',    telefono: '809-555-0808' },
    { nombre: 'Camila',    apellido: 'López',     telefono: '849-555-0909' },
    { nombre: 'Andrés',    apellido: 'Flores',    telefono: '829-555-1010' },
  ];
}

/* ══ 10. INICIALIZAR — enlazar eventos cuando el DOM esté listo ══ */
document.addEventListener('DOMContentLoaded', () => {

  // Búsqueda
  document.getElementById('searchInput').addEventListener('input', filterContacts);

  // Vista previa en tiempo real
  document.getElementById('fNombre').addEventListener('input', updatePreview);
  document.getElementById('fApellido').addEventListener('input', updatePreview);
  document.getElementById('fTelefono').addEventListener('input', updatePreview);

  // Botón guardar
  document.getElementById('btnSave').addEventListener('click', saveContact);

  // Cargar contactos iniciales
  loadContacts();
});