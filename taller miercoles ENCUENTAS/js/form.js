// Gestión del formulario de captura

function validarFormulario() {
  let ok = true;
  const campos = [
    { id: 'nombres',    fg: 'fg-nombres',    check: v => v.trim().length >= 3 },
    { id: 'edad',       fg: 'fg-edad',       check: v => v && parseInt(v) >= 18 && parseInt(v) <= 120 },
    { id: 'sexo',       fg: 'fg-sexo',       check: v => v !== '' },
    { id: 'escolaridad',fg: 'fg-escolaridad',check: v => v !== '' },
    { id: 'dep-nac',    fg: 'fg-dep-nac',    check: v => v !== '' },
    { id: 'ciudad-nac', fg: 'fg-ciudad-nac', check: v => v !== '' },
    { id: 'dep-res',    fg: 'fg-dep-res',    check: v => v !== '' },
    { id: 'ciudad-res', fg: 'fg-ciudad-res', check: v => v !== '' },
    { id: 'encuestador',fg: 'fg-encuestador',check: v => v !== '' },
    { id: 'jornada',    fg: 'fg-jornada',    check: v => v !== '' },
    { id: 'fecha',      fg: 'fg-fecha',      check: v => v !== '' },
  ];
  campos.forEach(c => {
    const el = document.getElementById('f-' + c.id);
    const fg = document.getElementById(c.fg);
    if (!c.check(el.value)) { fg.classList.add('has-error'); ok = false; }
    else fg.classList.remove('has-error');
  });
  return ok;
}

function limpiarFormulario() {
  ['nombres','edad','sexo','escolaridad','dep-nac','dep-res','encuestador','jornada','extra'].forEach(id => {
    const el = document.getElementById('f-' + id);
    if (el) el.value = '';
  });
  document.getElementById('f-ciudad-nac').innerHTML = '<option value="">Primero seleccione departamento</option>';
  document.getElementById('f-ciudad-res').innerHTML = '<option value="">Primero seleccione departamento</option>';
  document.getElementById('f-fecha').value = new Date().toISOString().split('T')[0];
  document.querySelectorAll('.form-group.has-error').forEach(fg => fg.classList.remove('has-error'));
}

function actualizarSelectEsc() {
  const sel = document.getElementById('f-escolaridad');
  sel.innerHTML = '<option value="">Seleccionar...</option>';
  opcionesEsc.forEach(e => {
    const o = document.createElement('option');
    o.value = e; o.textContent = e;
    sel.appendChild(o);
  });
  renderTagsEsc();
}

function actualizarSelectExtra() {
  const sel = document.getElementById('f-extra');
  sel.innerHTML = '<option value="">Seleccionar...</option>';
  opcionesExtra.forEach(e => {
    const o = document.createElement('option');
    o.value = e; o.textContent = e;
    sel.appendChild(o);
  });
  renderTagsExtra();
}

function agregarOpcionExtra() {
  const val = document.getElementById('extra-nueva').value.trim();
  if (!val) return;
  if (!opcionesExtra.includes(val)) {
    opcionesExtra.push(val);
    actualizarSelectExtra();
    showToast('Opción agregada ✓', 'success');
  }
  document.getElementById('extra-nueva').value = '';
}

function agregarOpcionEsc() {
  const val = document.getElementById('esc-nueva').value.trim();
  if (!val) return;
  if (!opcionesEsc.includes(val)) {
    opcionesEsc.push(val);
    actualizarSelectEsc();
    showToast('Nivel de escolaridad agregado ✓', 'success');
  }
  document.getElementById('esc-nueva').value = '';
}

function renderTagsExtra() {
  const c = document.getElementById('tag-list-extra');
  c.innerHTML = '';
  opcionesExtra.forEach((v, i) => {
    c.innerHTML += `<span class="tag">${v}<button class="tag-del" onclick="eliminarOpcionExtra(${i})">×</button></span>`;
  });
}

function renderTagsEsc() {
  const c = document.getElementById('tag-list-esc');
  c.innerHTML = '';
  opcionesEsc.forEach((v, i) => {
    c.innerHTML += `<span class="tag">${v}<button class="tag-del" onclick="eliminarOpcionEsc(${i})">×</button></span>`;
  });
}

function eliminarOpcionExtra(i) { opcionesExtra.splice(i, 1); actualizarSelectExtra(); }
function eliminarOpcionEsc(i)   { opcionesEsc.splice(i, 1);   actualizarSelectEsc();   }
