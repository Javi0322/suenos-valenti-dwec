import {
  renderHome,
  renderSesiones,
  renderCarrito,
  renderPreferencias,
  renderPerfil,
  flash,
  cargarSesiones
} from './funciones.js'

const app = document.getElementById('app')
const estado = { q: '' }

function aplicarTemaInicial() {
  const tema = localStorage.getItem('sv_tema') || 'claro'
  document.body.classList.remove('claro', 'oscuro')
  document.body.classList.add(tema)
}

function navegar(ruta, sesiones) {
  if (ruta === 'home') renderHome(app)
  if (ruta === 'sesiones') renderSesiones(app, sesiones, estado)
  if (ruta === 'carrito') renderCarrito(app)
  if (ruta === 'preferencias') renderPreferencias(app)
  if (ruta === 'perfil') renderPerfil(app)
}

function leerRuta() {
  const h = (window.location.hash || '#/').replace('#', '')
  if (h === '/sesiones') return 'sesiones'
  if (h === '/carrito') return 'carrito'
  if (h === '/preferencias') return 'preferencias'
  if (h === '/perfil') return 'perfil'
  return 'home'
}

function interceptarLinks(sesiones) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-nav]')
    if (!a) return
    e.preventDefault()
    const destino = a.dataset.nav
    window.location.hash = a.getAttribute('href')
    navegar(destino, sesiones)
  })

  window.addEventListener('hashchange', () => {
    navegar(leerRuta(), sesiones)
  })
}

async function init() {
  try {
    aplicarTemaInicial()
    const sesiones = await cargarSesiones()
    interceptarLinks(sesiones)
    navegar(leerRuta(), sesiones)
  } catch (e) {
    flash('error', e.message || 'Error inesperado')
    app.innerHTML = `<p style="text-align:center;">No se pudo iniciar la app.</p>`
  }
}

init()
