// Tabla de registros y panel de filtros

function poblarFiltros() {
  const preserve = id => document.getElementById(id).value;

  const escVal = preserve('fil-esc');
  const depVal = preserve('fil-dep');
  const encVal = preserve('fil-enc');

  const escSel = document.getElementById('fil-esc');
  escSel.innerHTML = '<option value="">Todas</option>';
  [...new Set(encuestas.map(e => e.escolaridad).filter(Boolean))].sort().forEach(v => {
    const o = document.createElement('option'); o.value = v; o.textContent = v;
    if (v === escVal) o.selected = true;
    escSel.appendChild(o);
  });

  const depSel = document.getElementById('fil-dep');
  const depsValidos = new Set(Object.keys(COLOMBIA_FALLBACK));
  depSel.innerHTML = '<option value="">Todos</option>';
  [...new Set(encuestas.map(e => e.depResidencia).filter(v => v && depsValidos.has(v)))]
    .sort((a, b) => a.localeCompare(b, 'es'))
    .forEach(v => {
      const o = document.createElement('option'); o.value = v; o.textContent = v;
      if (v === depVal) o.selected = true;
      depSel.appendChild(o);
    });

  const encSel = document.getElementById('fil-enc');
  encSel.innerHTML = '<option value="">Todos</option>';
  [...new Set(encuestas.map(e => e.encuestador).filter(Boolean))].sort().forEach(v => {
    const o = document.createElement('option'); o.value = v; o.textContent = v;
    if (v === encVal) o.selected = true;
    encSel.appendChild(o);
  });
}

function limpiarFiltros() {
  ['search-input','fil-sexo','fil-grupo','fil-esc','fil-dep','fil-enc','fil-jornada','fil-desde','fil-hasta'].forEach(id => {
    document.getElementById(id).value = '';
  });
  filtrarTabla();
}

function filtrarTabla() {
  const q        = document.getElementById('search-input').value.toLowerCase().trim();
  const filSexo  = document.getElementById('fil-sexo').value;
  const filGrupo = document.getElementById('fil-grupo').value;
  const filEsc   = document.getElementById('fil-esc').value;
  const filDep   = document.getElementById('fil-dep').value;
  const filEnc   = document.getElementById('fil-enc').value;
  const filJorn  = document.getElementById('fil-jornada').value;
  const filDesde = document.getElementById('fil-desde').value;
  const filHasta = document.getElementById('fil-hasta').value;

  const filtered = encuestas.filter(e => {
    const grupo = getGrupoEtario(parseInt(e.edad) || 0);
    if (q       && !(e.nombres || '').toLowerCase().includes(q)) return false;
    if (filSexo  && e.sexo          !== filSexo)  return false;
    if (filGrupo && grupo           !== filGrupo) return false;
    if (filEsc   && e.escolaridad   !== filEsc)   return false;
    if (filDep   && e.depResidencia !== filDep)   return false;
    if (filEnc   && e.encuestador   !== filEnc)   return false;
    if (filJorn  && e.jornada       !== filJorn)  return false;
    if (filDesde && e.fecha         <  filDesde)  return false;
    if (filHasta && e.fecha         >  filHasta)  return false;
    return true;
  });

  encuestasFiltradas = filtered;
  renderTablaRegistros(filtered);

  const activos = [q, filSexo, filGrupo, filEsc, filDep, filEnc, filJorn, filDesde, filHasta].filter(Boolean).length;
  const badge = document.getElementById('filtros-activos-badge');
  badge.style.display = activos ? '' : 'none';
  badge.textContent = activos;

  const total = encuestas.length;
  const vis   = filtered.length;
  document.getElementById('conteo-registros').textContent =
    (activos ? vis + ' de ' + total : total) + ' registros';
}

function renderTablaRegistros(lista) {
  const tbody = document.getElementById('tbl-registros');
  tbody.innerHTML = '';
  if (!lista.length) {
    const msg = encuestas.length
      ? 'Ningún registro coincide con los filtros aplicados.'
      : 'Sin registros. Use el formulario de captura para agregar encuestas.';
    tbody.innerHTML = `<tr><td colspan="11" style="text-align:center;color:var(--text3);padding:3rem;font-size:13px">${msg}</td></tr>`;
    return;
  }
  lista.forEach((e, idx) => {
    const jBadge   = e.jornada === 'Mañana' ? 'badge-m' : 'badge-t';
    const encBadge = e.encuestador === 'Supervisor' ? 'badge-sup' : 'badge-gray';
    const grupo    = getGrupoEtario(parseInt(e.edad) || 0);
    tbody.innerHTML += `<tr>
      <td style="color:var(--text3);font-family:'JetBrains Mono',monospace;font-size:11px">${String(lista.length - idx).padStart(3,'0')}</td>
      <td style="font-weight:600">${e.nombres}</td>
      <td style="font-family:'JetBrains Mono',monospace">${e.edad}</td>
      <td><span class="badge badge-etario">${grupo}</span></td>
      <td>${e.escolaridad}</td>
      <td>${e.ciudadResidencia}</td>
      <td>${e.depResidencia}</td>
      <td><span class="badge ${encBadge}">${e.encuestador}</span></td>
      <td><span class="badge ${jBadge}">${e.jornada}</span></td>
      <td style="font-family:'JetBrains Mono',monospace;font-size:12px">${formatFecha(e.fecha)}</td>
      <td><button class="btn btn-danger" style="padding:0 8px;height:28px;font-size:12px" onclick="eliminarEncuesta('${e.id}')">
        <svg viewBox="0 0 24 24" style="width:13px;height:13px;stroke:#fff;stroke-width:2;fill:none"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
      </button></td>
    </tr>`;
  });
}

function actualizarTablaRegistros() {
  poblarFiltros();
  filtrarTabla();
}
