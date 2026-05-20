// Punto de entrada: orquestación y arranque de la aplicación

function actualizarTodo() {
  actualizarMetricas();
  actualizarTablaRegistros();
  actualizarGraficos();
  actualizarTablasAnalisis();
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('f-fecha').value = new Date().toISOString().split('T')[0];
  inicializarGeografia();
  initMySQL();
});
