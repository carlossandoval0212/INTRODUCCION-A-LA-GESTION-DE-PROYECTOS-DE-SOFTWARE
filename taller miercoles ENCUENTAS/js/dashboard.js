// Dashboard: métricas, gráficos Chart.js y tablas de análisis

const COLORES = ['#00C896','#3B82F6','#F59E0B','#EF4444','#8B5CF6','#06B6D4','#EC4899','#10B981','#F97316','#6366F1'];

function actualizarMetricas() {
  document.getElementById('m-total').textContent    = encuestas.length;
  document.getElementById('m-deps').textContent     = new Set(encuestas.map(e => e.depResidencia).filter(Boolean)).size;
  document.getElementById('m-ciudades').textContent = new Set(encuestas.map(e => e.ciudadResidencia).filter(Boolean)).size;

  const manana = encuestas.filter(e => e.jornada === 'Mañana').length;
  const tarde  = encuestas.filter(e => e.jornada === 'Tarde').length;
  const jEl  = document.getElementById('m-jornada');
  const jSub = document.getElementById('m-jornada-sub');
  if (!encuestas.length)      { jEl.textContent = '—'; jSub.textContent = ''; }
  else if (manana >= tarde)   { jEl.textContent = 'Mañana'; jSub.textContent = manana + ' encuestas'; }
  else                        { jEl.textContent = 'Tarde';  jSub.textContent = tarde  + ' encuestas'; }

  const fechas = encuestas.map(e => e.fecha).filter(Boolean).sort();
  const pEl = document.getElementById('m-periodo');
  if (fechas.length >= 2)      pEl.textContent = formatFecha(fechas[0]) + ' → ' + formatFecha(fechas[fechas.length-1]);
  else if (fechas.length === 1) pEl.textContent = formatFecha(fechas[0]);
  else                          pEl.textContent = '—';

  document.getElementById('conteo-registros').textContent = encuestas.length + ' registros';
}

function actualizarGraficos() {
  const depCount = {};
  encuestas.forEach(e => { if (e.depResidencia) depCount[e.depResidencia] = (depCount[e.depResidencia]||0)+1; });
  renderChart('chart-dep', 'bar', Object.keys(depCount), Object.values(depCount));

  const ciudadCount = {};
  encuestas.forEach(e => { if (e.ciudadResidencia) ciudadCount[e.ciudadResidencia] = (ciudadCount[e.ciudadResidencia]||0)+1; });
  const top10 = Object.entries(ciudadCount).sort((a,b) => b[1]-a[1]).slice(0,10);
  renderChart('chart-ciudad', 'bar', top10.map(x=>x[0]), top10.map(x=>x[1]));

  const escCount = {};
  encuestas.forEach(e => { if (e.escolaridad) escCount[e.escolaridad] = (escCount[e.escolaridad]||0)+1; });
  renderChart('chart-esc', 'doughnut', Object.keys(escCount), Object.values(escCount));

  const etarioCount = {'18-24':0,'25-35':0,'36-55':0,'56+':0};
  encuestas.forEach(e => { const g = getGrupoEtario(parseInt(e.edad)||0); etarioCount[g] = (etarioCount[g]||0)+1; });
  renderChart('chart-etario', 'pie', Object.keys(etarioCount), Object.values(etarioCount));

  const fechaCount = {};
  encuestas.forEach(e => { if (e.fecha) fechaCount[e.fecha] = (fechaCount[e.fecha]||0)+1; });
  const fechaOrd = Object.entries(fechaCount).sort((a,b) => a[0].localeCompare(b[0]));
  renderChart('chart-fecha', 'line', fechaOrd.map(x=>formatFecha(x[0])), fechaOrd.map(x=>x[1]));

  const encCount = {};
  encuestas.forEach(e => { if (e.encuestador) encCount[e.encuestador] = (encCount[e.encuestador]||0)+1; });
  renderChart('chart-enc', 'bar', Object.keys(encCount), Object.values(encCount));

  const jorCount = {'Mañana':0,'Tarde':0};
  encuestas.forEach(e => { if (e.jornada) jorCount[e.jornada] = (jorCount[e.jornada]||0)+1; });
  renderChart('chart-jornada', 'doughnut', Object.keys(jorCount), Object.values(jorCount));
}

function renderChart(id, tipo, labels, data) {
  if (charts[id]) { charts[id].destroy(); }
  const ctx = document.getElementById(id);
  if (!ctx) return;
  const isDoughnut = tipo === 'doughnut' || tipo === 'pie';
  const isLine     = tipo === 'line';
  charts[id] = new Chart(ctx, {
    type: tipo,
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: isDoughnut ? COLORES : (isLine ? 'rgba(0,200,150,0.1)' : COLORES[0]),
        borderColor:     isDoughnut ? '#fff'   : (isLine ? COLORES[0]            : COLORES[0]),
        borderWidth:     isDoughnut ? 2        : (isLine ? 2                     : 0),
        fill: isLine,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: COLORES[0],
        borderRadius: isDoughnut || isLine ? 0 : 4,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: isDoughnut, position: 'bottom', labels: { font: { size: 11, family: 'Figtree' }, padding: 12, boxWidth: 10, boxHeight: 10 } }
      },
      scales: isDoughnut ? {} : {
        y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 11, family: 'Figtree' }, color: '#9CA3AF' }, grid: { color: 'rgba(0,0,0,0.04)' }, border: { display: false } },
        x: { ticks: { maxRotation: 35, font: { size: 10, family: 'Figtree' }, color: '#9CA3AF' }, grid: { display: false }, border: { display: false } }
      }
    }
  });
}

function actualizarTablasAnalisis() {
  // Tabla geográfica
  const geoMap = {};
  encuestas.forEach(e => {
    const k = e.depResidencia + '|' + e.ciudadResidencia;
    if (!geoMap[k]) geoMap[k] = { dep: e.depResidencia, ciudad: e.ciudadResidencia, n: 0 };
    geoMap[k].n++;
  });
  const tblGeo = document.getElementById('tbl-geo');
  tblGeo.innerHTML = '';
  if (!Object.values(geoMap).length) {
    tblGeo.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--text3);padding:2rem">Sin datos</td></tr>';
  }
  Object.values(geoMap).sort((a,b) => b.n-a.n).forEach(r => {
    tblGeo.innerHTML += `<tr><td>${r.dep}</td><td>${r.ciudad}</td><td><strong style="font-family:JetBrains Mono,monospace">${r.n}</strong></td></tr>`;
  });

  // Tabla educativa
  const eduMap = {};
  encuestas.forEach(e => {
    const k = `${e.ciudadResidencia}|${e.depResidencia}|${e.grupoEtario}|${e.escolaridad}`;
    if (!eduMap[k]) eduMap[k] = { ciudad: e.ciudadResidencia, dep: e.depResidencia, grupo: e.grupoEtario, esc: e.escolaridad, n: 0 };
    eduMap[k].n++;
  });
  const tblEdu = document.getElementById('tbl-edu');
  tblEdu.innerHTML = '';
  if (!Object.values(eduMap).length) {
    tblEdu.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text3);padding:2rem">Sin datos</td></tr>';
  }
  Object.values(eduMap).sort((a,b) => b.n-a.n).forEach(r => {
    tblEdu.innerHTML += `<tr><td>${r.ciudad}</td><td>${r.dep}</td><td><span class="badge badge-etario">${r.grupo}</span></td><td>${r.esc}</td><td><strong style="font-family:JetBrains Mono,monospace">${r.n}</strong></td></tr>`;
  });

  // Tabla por fecha
  const fechaMap = {};
  encuestas.forEach(e => { if (e.fecha) fechaMap[e.fecha] = (fechaMap[e.fecha]||0)+1; });
  const tblFecha = document.getElementById('tbl-fecha');
  tblFecha.innerHTML = '';
  if (!Object.entries(fechaMap).length) {
    tblFecha.innerHTML = '<tr><td colspan="2" style="text-align:center;color:var(--text3);padding:2rem">Sin datos</td></tr>';
  }
  Object.entries(fechaMap).sort((a,b) => b[0].localeCompare(a[0])).forEach(([f, n]) => {
    tblFecha.innerHTML += `<tr><td style="font-family:JetBrains Mono,monospace">${formatFecha(f)}</td><td><strong style="font-family:JetBrains Mono,monospace">${n}</strong></td></tr>`;
  });

  // Tabla encuestadores
  const encMap = {};
  encuestas.forEach(e => {
    const k = e.encuestador + '|' + e.jornada;
    if (!encMap[k]) encMap[k] = { enc: e.encuestador, jornada: e.jornada, n: 0 };
    encMap[k].n++;
  });
  const tblEnc = document.getElementById('tbl-enc');
  tblEnc.innerHTML = '';
  if (!Object.values(encMap).length) {
    tblEnc.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--text3);padding:2rem">Sin datos</td></tr>';
  }
  Object.values(encMap).sort((a,b) => b.n-a.n).forEach(r => {
    const jBadge   = r.jornada === 'Mañana' ? 'badge-m' : 'badge-t';
    const encBadge = r.enc === 'Supervisor' ? 'badge-sup' : 'badge-gray';
    tblEnc.innerHTML += `<tr><td><span class="badge ${encBadge}">${r.enc}</span></td><td><span class="badge ${jBadge}">${r.jornada}</span></td><td><strong style="font-family:JetBrains Mono,monospace">${r.n}</strong></td></tr>`;
  });
}
