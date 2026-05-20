// Comunicación con la API MySQL (api.php)

function setStatus(tipo, texto) {
  const dot = document.getElementById('status-dot');
  const txt = document.getElementById('status-text');
  dot.className   = 'status-dot' + (tipo ? ' ' + tipo : '');
  txt.textContent = texto;
}

async function initMySQL() {
  setStatus('', 'Conectando...');
  try {
    const res = await fetch(apiBase + '?action=ping');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Sin respuesta');
    apiOnline = true;
    setStatus('connected', 'MySQL OK');
    await cargarEncuestas();
  } catch(e) {
    apiOnline = false;
    setStatus('error', 'Modo local');
    const local = localStorage.getItem('encuestas_local');
    encuestas = local ? JSON.parse(local) : [];
    actualizarTodo();
  }
}

async function cargarEncuestas() {
  try {
    const res  = await fetch(apiBase + '?action=listar');
    const data = await res.json();
    encuestas  = Array.isArray(data) ? data : [];
    actualizarTodo();
    showToast('Cargados ' + encuestas.length + ' registros desde MySQL ✓', 'success');
  } catch(e) {
    showToast('Error al cargar datos de MySQL', 'error');
  }
}

async function guardarEncuesta() {
  if (!validarFormulario()) {
    showToast('Corrija los errores antes de guardar', 'error');
    return;
  }
  const edad  = parseInt(document.getElementById('f-edad').value);
  const datos = {
    nombres:          document.getElementById('f-nombres').value.trim(),
    edad:             edad,
    grupoEtario:      getGrupoEtario(edad),
    sexo:             document.getElementById('f-sexo').value,
    escolaridad:      document.getElementById('f-escolaridad').value,
    depNacimiento:    document.getElementById('f-dep-nac').value,
    ciudadNacimiento: document.getElementById('f-ciudad-nac').value,
    depResidencia:    document.getElementById('f-dep-res').value,
    ciudadResidencia: document.getElementById('f-ciudad-res').value,
    encuestador:      document.getElementById('f-encuestador').value,
    jornada:          document.getElementById('f-jornada').value,
    fecha:            document.getElementById('f-fecha').value,
    extra:            document.getElementById('f-extra').value,
    fechaRegistro:    new Date().toISOString(),
  };
  try {
    if (apiOnline) {
      const res    = await fetch(apiBase + '?action=guardar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
      const result = await res.json();
      if (!result.ok) throw new Error(result.error || 'Error al guardar');
      datos.id = result.id;
      showToast('Encuesta guardada en MySQL ✓', 'success');
    } else {
      datos.id = 'local_' + Date.now();
      showToast('Guardado localmente ✓', 'success');
    }
    encuestas.unshift(datos);
    if (!apiOnline) localStorage.setItem('encuestas_local', JSON.stringify(encuestas));
    actualizarTodo();
    limpiarFormulario();
  } catch(e) {
    showToast('Error al guardar: ' + e.message, 'error');
  }
}

async function eliminarEncuesta(id) {
  try {
    if (apiOnline) {
      const res    = await fetch(apiBase + '?action=eliminar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const result = await res.json();
      if (!result.ok) throw new Error(result.error || 'Error');
    }
    encuestas = encuestas.filter(e => String(e.id) !== String(id));
    if (!apiOnline) localStorage.setItem('encuestas_local', JSON.stringify(encuestas));
    actualizarTodo();
    showToast('Registro eliminado correctamente', 'success');
  } catch(e) {
    showToast('Error al eliminar el registro', 'error');
  }
}

async function sincronizarBD() {
  const btn = document.getElementById('btn-sync');
  if (btn) { btn.disabled = true; btn.style.opacity = '0.6'; }
  await initMySQL();
  if (btn) { btn.disabled = false; btn.style.opacity = ''; }
}
