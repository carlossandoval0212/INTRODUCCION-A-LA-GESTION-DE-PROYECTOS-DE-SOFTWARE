// Navegación, notificaciones, modal y utilidades de UI

const pageInfo = {
  'captura':   { title: 'Nueva Encuesta', sub: 'Complete el formulario para registrar' },
  'dashboard': { title: 'Dashboard',      sub: 'Estadísticas y análisis de encuestas' },
  'registros': { title: 'Registros',      sub: 'Consulta, filtra y exporta datos' },
  'config':    { title: 'Configuración',  sub: 'Opciones del formulario y zona de administración' },
  'insights':  { title: 'IA Insights',    sub: 'Análisis inteligente de datos capturados' },
};

function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('section-' + id).classList.add('active');
  document.getElementById('nav-' + id).classList.add('active');
  const info = pageInfo[id] || {};
  document.getElementById('topbar-title').textContent = info.title || '';
  document.getElementById('topbar-sub').textContent   = info.sub   || '';
  if (id === 'dashboard') { setTimeout(actualizarGraficos, 50); actualizarTablasAnalisis(); actualizarMetricas(); }
  if (id === 'insights')  { renderInsights(); }
}

function showTab(id) {
  ['tab-geo','tab-edu','tab-fecha','tab-enc'].forEach(t => {
    document.getElementById(t).style.display = t === id ? '' : 'none';
  });
  document.querySelectorAll('.tab').forEach((t, i) => {
    const ids = ['tab-geo','tab-edu','tab-fecha','tab-enc'];
    t.classList.toggle('active', ids[i] === id);
  });
  setTimeout(actualizarGraficos, 50);
}

function showToast(msg, tipo) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show' + (tipo ? ' ' + tipo : '');
  setTimeout(() => t.classList.remove('show'), 3500);
}

function confirmarBorrarTodo() {
  document.getElementById('modal-title').textContent = 'Eliminar todos los registros';
  document.getElementById('modal-body').innerHTML =
    '<p>Esta acción eliminará permanentemente <strong>' + encuestas.length + ' registros</strong> de la base de datos MySQL. Esta operación no se puede deshacer.<br><br>¿Está seguro de continuar?</p>';
  document.getElementById('modal-confirm-btn').onclick = borrarTodo;
  document.getElementById('modal-bg').classList.add('open');
}

async function borrarTodo() {
  cerrarModal();
  try {
    if (apiOnline) {
      const res = await fetch(apiBase + '?action=borrar_todo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const result = await res.json();
      if (!result.ok) throw new Error(result.error || 'Error');
    }
    encuestas = [];
    localStorage.removeItem('encuestas_local');
    actualizarTodo();
    showToast('Todos los registros eliminados', 'success');
  } catch(e) {
    showToast('Error al eliminar los registros', 'error');
  }
}

function cerrarModal() {
  document.getElementById('modal-bg').classList.remove('open');
}

function animCount(el, to, ms) {
  if (!el) return;
  ms = ms || 700;
  const from = parseInt(el.textContent) || 0;
  if (from === to) return;
  const t0   = performance.now();
  const tick = function(now) {
    const p    = Math.min((now - t0) / ms, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (to - from) * ease);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
