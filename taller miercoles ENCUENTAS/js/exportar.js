// Exportación de datos en múltiples formatos

function _datosAExportar() {
  return (encuestasFiltradas && encuestasFiltradas.length < encuestas.length)
    ? encuestasFiltradas
    : encuestas;
}

function _mensajeExport(formato) {
  const datos = _datosAExportar();
  const esFiltrado = datos.length < encuestas.length;
  const detalle = esFiltrado ? `${datos.length} de ${encuestas.length} registros (filtro activo)` : `${datos.length} registros`;
  showToast(`Archivo ${formato} exportado ✓ — ${detalle}`, 'success');
}

function exportarExcel() {
  const datos = _datosAExportar();
  if (!datos.length) { showToast('No hay datos para exportar', 'error'); return; }
  const data = datos.map((e, i) => ({
    'N°': i + 1,
    'Nombres': e.nombres,
    'Edad': e.edad,
    'Grupo etario': getGrupoEtario(parseInt(e.edad) || 0),
    'Sexo': e.sexo,
    'Escolaridad': e.escolaridad,
    'Depto nacimiento': e.depNacimiento,
    'Ciudad nacimiento': e.ciudadNacimiento,
    'Depto residencia': e.depResidencia,
    'Ciudad residencia': e.ciudadResidencia,
    'Encuestador': e.encuestador,
    'Jornada': e.jornada,
    'Fecha captura': formatFecha(e.fecha),
    'Campo extra': e.extra || ''
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Encuestas');
  XLSX.writeFile(wb, 'encuestas_' + new Date().toISOString().split('T')[0] + '.xlsx');
  _mensajeExport('Excel');
}

function exportarCSV() {
  const datos = _datosAExportar();
  if (!datos.length) { showToast('No hay datos para exportar', 'error'); return; }
  const headers = ['N°','Nombres','Edad','Grupo etario','Sexo','Escolaridad','Depto nac','Ciudad nac','Depto res','Ciudad res','Encuestador','Jornada','Fecha','Extra'];
  const rows = datos.map((e, i) =>
    [i+1, e.nombres, e.edad, getGrupoEtario(parseInt(e.edad)||0), e.sexo, e.escolaridad,
     e.depNacimiento, e.ciudadNacimiento, e.depResidencia, e.ciudadResidencia,
     e.encuestador, e.jornada, formatFecha(e.fecha), e.extra||'']
    .map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')
  );
  const csv = '﻿' + [headers.join(','), ...rows].join('\n');
  descargar('encuestas_' + new Date().toISOString().split('T')[0] + '.csv', csv, 'text/csv;charset=utf-8');
  _mensajeExport('CSV');
}

function exportarTXT() {
  const datos = _datosAExportar();
  if (!datos.length) { showToast('No hay datos para exportar', 'error'); return; }
  const sep    = '─'.repeat(80);
  const esFiltrado = datos.length < encuestas.length;
  const header = 'SISTEMA DE GESTIÓN DE ENCUESTAS\nFecha de exportación: ' + new Date().toLocaleDateString('es-CO') +
    '\nTotal registros: ' + datos.length + (esFiltrado ? ' (filtro activo — total en sistema: ' + encuestas.length + ')' : '');
  const lineas = datos.map((e, i) =>
    `[${i+1}] ${e.nombres}\n    Edad: ${e.edad} años (${getGrupoEtario(parseInt(e.edad)||0)}) | Sexo: ${e.sexo}\n    Escolaridad: ${e.escolaridad}\n    Nacimiento: ${e.ciudadNacimiento}, ${e.depNacimiento}\n    Residencia: ${e.ciudadResidencia}, ${e.depResidencia}\n    Encuestador: ${e.encuestador} | Jornada: ${e.jornada}\n    Fecha captura: ${formatFecha(e.fecha)}`
  );
  descargar(
    'encuestas_' + new Date().toISOString().split('T')[0] + '.txt',
    header + '\n' + sep + '\n\n' + lineas.join('\n\n' + sep + '\n\n'),
    'text/plain;charset=utf-8'
  );
  _mensajeExport('TXT');
}

function descargar(nombre, contenido, tipo) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  a.download = nombre;
  a.click();
}
