// Geografía — datos locales de Colombia, sin API externa

function inicializarGeografia() {
  poblarSelectsDeps();
  setGeoStatus('local');
}

function setGeoStatus(estado) {
  const el = document.getElementById('geo-status');
  if (!el) return;
  const map = {
    local: { txt: 'Geografía: datos locales ✓', color: 'var(--teal)' },
  };
  const s = map[estado] || map.local;
  el.textContent = s.txt;
  el.style.color  = s.color;
}

function actualizarCiudades(tipo) {
  const depName = document.getElementById('f-dep-' + tipo).value;
  const sel     = document.getElementById('f-ciudad-' + tipo);
  if (!depName) {
    sel.innerHTML = '<option value="">Primero seleccione departamento</option>';
    return;
  }
  const ciudades = (COLOMBIA_FALLBACK[depName] || []).slice().sort((a, b) => a.localeCompare(b, 'es'));
  sel.innerHTML = '<option value="">Seleccionar municipio...</option>';
  ciudades.forEach(c => {
    const o = document.createElement('option');
    o.value = c; o.textContent = c;
    sel.appendChild(o);
  });
}

function poblarSelectsDeps() {
  const deps = Object.keys(COLOMBIA_FALLBACK).sort((a, b) => a.localeCompare(b, 'es'));
  ['f-dep-nac', 'f-dep-res'].forEach(id => {
    const sel = document.getElementById(id);
    sel.innerHTML = '<option value="">Seleccionar...</option>';
    deps.forEach(name => {
      const o = document.createElement('option');
      o.value = name; o.textContent = name;
      sel.appendChild(o);
    });
  });
  actualizarSelectEsc();
  actualizarSelectExtra();
}
