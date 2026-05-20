(function() {
  const sess = JSON.parse(localStorage.getItem('yovendo_user') || 'null');
  const path = window.location.pathname;

  if (!sess && !path.endsWith('login.html')) {
    window.location.href = 'login.html';
    return;
  }

  if (sess) {
    const elNombre = document.getElementById('sidebar-nombre');
    const elRol = document.getElementById('sidebar-rol');
    if (elNombre) elNombre.textContent = sess.nombre;
    if (elRol) elRol.textContent = sess.rol;
  }
})();

function cerrarSesion() {
  localStorage.removeItem('yovendo_user');
  window.location.href = 'login.html';
}
