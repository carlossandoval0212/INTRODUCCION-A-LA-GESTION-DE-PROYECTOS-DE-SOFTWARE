// Insights automáticos basados en los datos capturados

function generarInsights() {
  const ins = [];
  if (!encuestas.length) {
    ins.push({ tipo:'info', label:'Sin datos', texto:'No hay encuestas registradas. Use el formulario <strong>"Nueva Encuesta"</strong> para comenzar a capturar datos.' });
    return ins;
  }

  const deps        = new Set(encuestas.map(e => e.depResidencia).filter(Boolean));
  const ciudades    = new Set(encuestas.map(e => e.ciudadResidencia).filter(Boolean));
  const totalDeps   = Object.keys(COLOMBIA_FALLBACK).length;
  ins.push({
    tipo: deps.size >= 10 ? 'ok' : deps.size >= 5 ? 'info' : 'warn',
    label: 'Cobertura geográfica',
    texto: 'Se cubrieron <strong>' + deps.size + '</strong> de ' + totalDeps + ' departamentos (' + Math.round(deps.size/totalDeps*100) + '%) y <strong>' + ciudades.size + '</strong> ciudades distintas de Colombia.'
  });

  const manana = encuestas.filter(e => e.jornada === 'Mañana').length;
  const tarde  = encuestas.filter(e => e.jornada === 'Tarde').length;
  if (manana !== tarde) {
    const lider = manana > tarde ? 'Mañana' : 'Tarde';
    const otro  = manana > tarde ? 'Tarde'  : 'Mañana';
    const nL = Math.max(manana, tarde), nO = Math.min(manana, tarde);
    ins.push({ tipo:'ok', label:'Jornada más efectiva',
      texto: 'La jornada <strong>' + lider + '</strong> supera a <strong>' + otro + '</strong> por ' + Math.round((nL-nO)/encuestas.length*100) + ' p.p. (' + nL + ' vs ' + nO + ' encuestas). Recomendada para futuros levantamientos.'
    });
  } else {
    ins.push({ tipo:'info', label:'Jornadas equilibradas', texto: 'Mañana y Tarde tienen el mismo rendimiento: <strong>' + manana + ' encuestas</strong> cada una. No existe una jornada claramente superior.' });
  }

  const encCountI = {};
  encuestas.forEach(e => { if (e.encuestador) encCountI[e.encuestador] = (encCountI[e.encuestador]||0)+1; });
  const sorted = Object.entries(encCountI).sort((a,b) => b[1]-a[1]);
  if (sorted.length) {
    const nombre = sorted[0][0], total = sorted[0][1];
    const avg  = (encuestas.length / sorted.length).toFixed(1);
    const diff = total - Math.round(parseFloat(avg));
    ins.push({ tipo:'ok', label:'Encuestador destacado',
      texto: '<strong>' + nombre + '</strong> lidera con <strong>' + total + ' registros</strong> (promedio del equipo: ' + avg + '). ' + (diff > 0 ? 'Supera el promedio en ' + diff + ' encuesta(s).' : 'Está en línea con el promedio del equipo.')
    });
  }

  const escCountI = {};
  encuestas.forEach(e => { if (e.escolaridad) escCountI[e.escolaridad] = (escCountI[e.escolaridad]||0)+1; });
  const topEsc = Object.entries(escCountI).sort((a,b) => b[1]-a[1])[0];
  if (topEsc) {
    ins.push({ tipo:'info', label:'Nivel educativo dominante',
      texto: 'El nivel <strong>"' + topEsc[0] + '"</strong> es el más frecuente: <strong>' + topEsc[1] + ' personas</strong> (' + Math.round(topEsc[1]/encuestas.length*100) + '%). Clave para el estudio poblacional.'
    });
  }

  const etario = {'18-24':0,'25-35':0,'36-55':0,'56+':0};
  encuestas.forEach(e => { const g = getGrupoEtario(parseInt(e.edad)||0); etario[g]++; });
  const topE      = Object.entries(etario).sort((a,b) => b[1]-a[1])[0];
  const etarioMsg = topE[0]==='56+' ? 'Alta presencia del segmento adulto mayor.' : topE[0]==='18-24' ? 'Predominio de jóvenes en la muestra.' : 'Grupo poblacional activo dominante.';
  ins.push({ tipo:'info', label:'Grupo etario representativo',
    texto: 'El grupo <strong>' + topE[0] + ' años</strong> concentra el <strong>' + Math.round(topE[1]/encuestas.length*100) + '%</strong> (' + topE[1] + ' personas). ' + etarioMsg
  });

  const fechasI = encuestas.map(e => e.fecha).filter(Boolean).sort();
  if (fechasI.length >= 2) {
    const dias = Math.max(1, Math.round((new Date(fechasI[fechasI.length-1]) - new Date(fechasI[0]))/86400000)+1);
    const prom = (encuestas.length/dias).toFixed(1);
    const fcI  = {};
    encuestas.forEach(e => { if (e.fecha) fcI[e.fecha] = (fcI[e.fecha]||0)+1; });
    const pico = Object.entries(fcI).sort((a,b) => b[1]-a[1])[0];
    ins.push({ tipo: parseFloat(prom)>=3?'ok':'warn', label:'Ritmo de captura',
      texto: 'Promedio de <strong>' + prom + ' encuestas/día</strong> en <strong>' + dias + ' días</strong> de levantamiento. Día pico: <strong>' + formatFecha(pico[0]) + '</strong> con ' + pico[1] + ' registro(s).'
    });
  }

  const sexoI = {};
  encuestas.forEach(e => { if (e.sexo) sexoI[e.sexo] = (sexoI[e.sexo]||0)+1; });
  if (Object.keys(sexoI).length >= 2) {
    const pM  = Math.round((sexoI['Masculino']||0)/encuestas.length*100);
    const pF  = Math.round((sexoI['Femenino'] ||0)/encuestas.length*100);
    const bal = Math.abs(pM-pF);
    ins.push({ tipo: bal<=25?'ok':'warn', label:'Distribución por sexo',
      texto: 'Masculino: <strong>' + pM + '%</strong> · Femenino: <strong>' + pF + '%</strong>. ' + (bal<=10?'Muestra equilibrada por género.':bal<=25?'Ligero desbalance entre géneros.':'Desbalance significativo; ampliar la muestra del género minoritario.')
    });
  }

  const sinFecha  = encuestas.filter(e => !e.fecha).length;
  const sinUbicac = encuestas.filter(e => !e.ciudadResidencia||!e.depResidencia).length;
  if (sinFecha + sinUbicac > 0) {
    const det = [sinFecha>0?sinFecha+' sin fecha':'', sinUbicac>0?sinUbicac+' sin ubicación':''].filter(Boolean).join(' y ');
    ins.push({ tipo:'bad', label:'Alerta de calidad de datos', texto: 'Registros incompletos: <strong>' + det + '</strong>. Pueden afectar la precisión del análisis geográfico y temporal.' });
  } else {
    ins.push({ tipo:'ok', label:'Calidad de datos óptima',
      texto: 'Los <strong>' + encuestas.length + ' registros</strong> tienen fecha y ubicación completa. Integridad óptima para el análisis poblacional requerido.'
    });
  }
  return ins;
}

function renderInsights() {
  const ins    = generarInsights();
  const grid   = document.getElementById('insights-grid');
  const scores = document.getElementById('ins-scores');
  if (!grid || !scores) return;

  const depsSize = new Set(encuestas.map(e => e.depResidencia).filter(Boolean)).size;
  const sinInc   = encuestas.filter(e => !e.fecha||!e.ciudadResidencia).length;
  const calidad  = encuestas.length ? Math.round((1-sinInc/encuestas.length)*100) : 0;
  const fArr     = encuestas.map(e => e.fecha).filter(Boolean).sort();
  const dias     = fArr.length>=2 ? Math.max(1,Math.round((new Date(fArr[fArr.length-1])-new Date(fArr[0]))/86400000)+1) : 1;
  const ritmo    = encuestas.length ? (encuestas.length/dias).toFixed(1) : '0.0';
  const totalDep = Object.keys(COLOMBIA_FALLBACK).length;
  const sc       = v => v>=80?'var(--teal)':v>=50?'var(--amber)':'var(--red)';

  scores.innerHTML =
    '<div class="score-card"><div class="score-val" style="color:'+sc(calidad)+'">'+calidad+'%</div><div class="score-lbl">Calidad de datos</div></div>'+
    '<div class="score-card"><div class="score-val" style="color:'+sc(Math.round(depsSize/totalDep*100))+'">'+depsSize+'</div><div class="score-lbl">Departamentos cubiertos</div></div>'+
    '<div class="score-card"><div class="score-val" style="color:var(--sky)">'+encuestas.length+'</div><div class="score-lbl">Total encuestas</div></div>'+
    '<div class="score-card"><div class="score-val" style="color:var(--teal2);font-size:26px;margin-top:4px">'+ritmo+'</div><div class="score-lbl">Encuestas / día</div></div>';

  const IC = {
    ok:   '<svg viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
    warn: '<svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    bad:  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
  };
  grid.innerHTML = ins.map(i =>
    '<div class="ins-card '+i.tipo+'"><div class="ins-icon">'+(IC[i.tipo]||IC.info)+'</div><div style="flex:1"><div class="ins-label">'+i.label+'</div><div class="ins-text">'+i.texto+'</div></div></div>'
  ).join('');
}
