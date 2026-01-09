const KEY = 'sv_carrito'

export function getCarrito() {
  const raw = localStorage.getItem(KEY)
  return raw ? JSON.parse(raw) : []
}

export function setCarrito(items) {
  localStorage.setItem(KEY, JSON.stringify(items))
}

export function addAlCarrito(sesion) {
  const carrito = getCarrito()
  carrito.push(sesion)
  setCarrito(carrito)
  return carrito
}

export function removeDelCarrito(index) {
  const carrito = getCarrito()
  carrito.splice(index, 1)
  setCarrito(carrito)
  return carrito
}

export function vaciarCarrito() {
  setCarrito([])
  return []
}

export function getTotal() {
  const carrito = getCarrito()
  return carrito.reduce((acc, item) => acc + Number(item.precio || 0), 0)
}

export function getCount() {
  return getCarrito().length
}

export async function cargarSesiones() {
  const res = await fetch('./data/sesiones.json')
  if (!res.ok) throw new Error('No se pudo cargar el JSON de sesiones')
  return await res.json()
}

function setBodyView(view) {
  document.body.classList.remove('home', 'sesiones', 'preferencias', 'perfil')
  document.body.classList.add(view)
}

export function flash(tipo, texto) {
  const el = document.getElementById('flash-message')
  el.className = ''
  el.classList.add(tipo)
  el.textContent = texto
  el.style.opacity = '1'
  el.style.transform = 'translateY(0)'
  window.clearTimeout(el.dataset.t)
  const t = window.setTimeout(() => {
    el.style.opacity = '0'
    el.style.transform = 'translateY(-6px)'
  }, 1800)
  el.dataset.t = t
}

export function renderHome(app) {
  setBodyView('home')

  const count = getCount()
  const total = getTotal()

  app.innerHTML = `
  <ul>
    <li><a href="#/sesiones" class="btn" data-nav="sesiones" data-icon="🧘">Ver sesiones</a></li>
    <li><a href="#/carrito" class="btn" data-nav="carrito" data-icon="🛒">Carrito (${count})</a></li>
    <li><a href="#/preferencias" class="btn" data-nav="preferencias" data-icon="🌗">Preferencias</a></li>
    <li><a href="#/perfil" class="btn" data-nav="perfil" data-icon="👤"  data-icon="👤" data-icon="👤">Resumen (€${total})</a></li>
  </ul>
`
}

export function renderSesiones(app, sesiones, estado) {
  setBodyView('sesiones')

  const yaEnSesiones = app.dataset.view === 'sesiones'
  const tieneEstructura = !!app.querySelector('#lista-sesiones')

  if (!yaEnSesiones || !tieneEstructura) {
    app.dataset.view = 'sesiones'

    app.innerHTML = `
      <form id="buscador">
        <div>
          <label for="q">Buscar sesión</label>
          <input id="q" type="text" placeholder="Escribe para filtrar..." />
        </div>
        <div>
          <button type="button" id="limpiar-filtro">Limpiar filtro</button>
        </div>
      </form>

      <ul id="lista-sesiones"></ul>

      <p style="text-align:center;">
      <a href="#/carrito" class="btn" data-nav="carrito">Ver carrito</a>
    </p>

      <p style="text-align:center;">
        <a href="/" data-nav="home" class="btn">Volver al inicio</a>
      </p>
    `

    const input = app.querySelector('#q')
    input.value = estado.q || ''

    const btnLimpiar = app.querySelector('#limpiar-filtro')

    btnLimpiar.addEventListener('click', () => {
      estado.q = ''
      input.value = ''
      btnLimpiar.style.display = 'none'
      input.focus()
      renderListaSesiones(app, sesiones, estado)
    })

    btnLimpiar.style.display = estado.q ? 'block' : 'none'

    input.addEventListener('input', () => {
      estado.q = input.value
      btnLimpiar.style.display = estado.q ? 'block' : 'none'
      renderListaSesiones(app, sesiones, estado)
    })
  }

  renderListaSesiones(app, sesiones, estado)
}

function renderListaSesiones(app, sesiones, estado) {
  const ul = app.querySelector('#lista-sesiones')

  const q = normalizarTexto(estado.q || '')

  const filtradas = sesiones.filter((s) =>
    normalizarTexto(s.nombre).includes(q)
  )

  ul.innerHTML = filtradas
    .map(
      (s) => `
    <li>
      <div>
        <strong>${escapeHtml(s.nombre)}</strong>
        <p>Precio: €${Number(s.precio).toFixed(2)}</p>
      </div>
      <form data-add="${s.id}">
        <button type="submit">Añadir al Carrito</button>
      </form>
    </li>
  `
    )
    .join('')

  ul.querySelectorAll('form[data-add]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      const id = Number(form.dataset.add)
      const sesion = sesiones.find((x) => x.id === id)
      if (!sesion) return
      addAlCarrito(sesion)
      flash('ok', 'Añadida al carrito')
    })
  })
}

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function renderCarrito(app) {
  setBodyView('perfil')

  const carrito = getCarrito()
  const total = getTotal()

  if (carrito.length === 0) {
    app.innerHTML = `
      <h3>Carrito espiritual</h3>
      <p class="card">Tu carrito está vacío.</p>
      <p style="text-align:center;">
        <a href="#/sesiones" class="btn" data-nav="sesiones">Ir a sesiones</a>
      </p>
      <p style="text-align:center;">
        <a href="#/" class="btn" data-nav="home">Volver al inicio</a>
      </p>
    `
    return
  }

  app.innerHTML = `
    <h3>Carrito espiritual</h3>
    <p class="card"><strong>Total:</strong> €${total.toFixed(
      2
    )} · <strong>Sesiones:</strong> ${carrito.length}</p>

    <ul>
      ${carrito
        .map(
          (item, idx) => `
        <li>
          ${escapeHtml(item.nombre)}<br />
          €${Number(item.precio).toFixed(2)}
          <form data-remove="${idx}">
            <button type="submit">Eliminar</button>
          </form>
        </li>
      `
        )
        .join('')}
    </ul>

    <form id="vaciar">
      <button type="submit">Vaciar carrito</button>
    </form>

    <p style="text-align:center;">
      <a href="#/sesiones" class="btn" data-nav="sesiones">Seguir explorando</a>
    </p>
    <p style="text-align:center;">
      <a href="#/" class="btn" data-nav="home">Volver al inicio</a>
    </p>
  `

  app.querySelectorAll('form[data-remove]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      removeDelCarrito(Number(form.dataset.remove))
      flash('ok', 'Eliminada del carrito')
      renderCarrito(app)
    })
  })

  app.querySelector('#vaciar').addEventListener('submit', (e) => {
    e.preventDefault()
    vaciarCarrito()
    flash('ok', 'Carrito vaciado')
    renderCarrito(app)
  })
}

export function renderPreferencias(app) {
  setBodyView('preferencias')

  const tema = localStorage.getItem('sv_tema') || ''
  const nombre = localStorage.getItem('sv_nombre') || ''
  const email = localStorage.getItem('sv_email') || ''

  app.innerHTML = `
    <ul>
      <li><a href="/tema/claro" data-tema="claro" data-icon="☀️" >Tema claro</a></li>
      <li><a href="/tema/oscuro" data-tema="oscuro" data-icon="🌑" >Tema oscuro</a></li>
      <li><a href="/borrar-tema" data-tema="reset" data-icon="❌" >Borrar tema</a></li>
    </ul>

    <form id="prefs">
      <div>
        <label for="nombre">Nombre</label>
        <input id="nombre" name="nombre" type="text" value="${escapeHtml(
          nombre
        )}" />
        <p id="err-nombre" class="error" style="display:none;"></p>
      </div>

      <div>
        <label for="email">Email</label>
        <input id="email" name="email" type="email" value="${escapeHtml(
          email
        )}" />
        <p id="err-email" class="error" style="display:none;"></p>
      </div>

      <button type="submit">Guardar preferencias</button>
      <p id="ok" class="ok" style="display:none;"></p>
    </form>

    <p style="text-align:center;">
      <a href="/" class="btn" data-nav="home">Volver al inicio</a>
    </p>
  `

  app.querySelectorAll('a[data-tema]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault()
      const val = a.dataset.tema
      if (val === 'reset') {
        localStorage.removeItem('sv_tema')
        document.body.classList.remove('claro', 'oscuro')
        document.body.classList.add('claro')
        flash('ok', 'Tema restablecido')
        return
      }
      localStorage.setItem('sv_tema', val)
      document.body.classList.remove('claro', 'oscuro')
      document.body.classList.add(val)
      flash('ok', `Tema ${val} aplicado`)
    })
  })

  const form = app.querySelector('#prefs')
  form.addEventListener('submit', (e) => {
    e.preventDefault()

    const n = form.nombre.value.trim()
    const em = form.email.value.trim()

    const errNombre = app.querySelector('#err-nombre')
    const errEmail = app.querySelector('#err-email')
    const ok = app.querySelector('#ok')

    errNombre.style.display = 'none'
    errEmail.style.display = 'none'
    ok.style.display = 'none'

    let valid = true

    if (n.length < 3) {
      errNombre.textContent = 'El nombre debe tener al menos 3 caracteres.'
      errNombre.style.display = 'block'
      valid = false
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)
    if (!emailOk) {
      errEmail.textContent = 'Introduce un email válido.'
      errEmail.style.display = 'block'
      valid = false
    }

    if (!valid) {
      flash('error', 'Revisa el formulario')
      return
    }

    localStorage.setItem('sv_nombre', n)
    localStorage.setItem('sv_email', em)

    ok.textContent = 'Preferencias guardadas.'
    ok.style.display = 'block'
    flash('ok', 'Preferencias guardadas')
  })

  if (tema) {
    document.body.classList.remove('claro', 'oscuro')
    document.body.classList.add(tema)
  }
}

export function renderPerfil(app) {
  setBodyView('perfil')

  const nombre = localStorage.getItem('sv_nombre') || 'Sin nombre'
  const email = localStorage.getItem('sv_email') || 'Sin email'
  const tema = localStorage.getItem('sv_tema') || 'claro'
  const total = getTotal()
  const count = getCount()

  app.innerHTML = `
    <h3>Resumen</h3>
    <p class="card"><strong>Nombre:</strong> ${escapeHtml(nombre)}</p>
    <p class="card"><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p class="card"><strong>Tema:</strong> ${escapeHtml(tema)}</p>
    <p class="card"><strong>Carrito:</strong> ${count} sesiones · €${total.toFixed(
    2
  )}</p>

    <p style="text-align:center;">
      <a href="#/carrito" class="btn" data-nav="carrito">Ver carrito</a>
    </p>
    <p style="text-align:center;">
      <a href="#/" class="btn" data-nav="home">Volver al inicio</a>
    </p>
  `
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}
