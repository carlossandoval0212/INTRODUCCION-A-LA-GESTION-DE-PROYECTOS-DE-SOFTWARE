// Estado global de la aplicación y funciones utilitarias puras

let encuestas = [];
let encuestasFiltradas = [];
let charts = {};
let opcionesExtra = ["Estrato 1","Estrato 2","Estrato 3","Estrato 4","Estrato 5","Estrato 6"];
let opcionesEsc = ["Ninguno","Primaria incompleta","Primaria completa","Secundaria incompleta","Secundaria completa","Técnico/Tecnólogo","Universitario incompleto","Universitario completo","Posgrado"];
let apiOnline = false;
let apiBase = 'api.php';

function getGrupoEtario(edad) {
  if (edad <= 24) return '18-24';
  if (edad <= 35) return '25-35';
  if (edad <= 55) return '36-55';
  return '56+';
}

function formatFecha(f) {
  if (!f) return '';
  const [y, m, d] = f.split('-');
  return d + '/' + m + '/' + y;
}
