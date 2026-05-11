/**
 * Formulario Web - Registro de Usuarios
 * Taller AA1 - Prueba y Calidad de Software
 */

import { useState, useEffect } from 'react'
import './App.css'
import Footer from './Footer'

const API_URL = 'http://localhost:3001/api/usuarios'

function validarFormulario({ nombre, email, edad }) {
  const errores = {}
  if (!nombre.trim()) errores.nombre = 'El nombre es obligatorio'
  else if (nombre.trim().length < 3) errores.nombre = 'Mínimo 3 caracteres'

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!email.trim()) errores.email = 'El email es obligatorio'
  else if (!emailRegex.test(email)) errores.email = 'Email no válido'

  if (!edad) errores.edad = 'La edad es obligatoria'
  else if (isNaN(edad) || Number(edad) < 1 || Number(edad) > 120)
    errores.edad = 'Edad entre 1 y 120'

  return errores
}

export default function App() {
  const [form, setForm] = useState({ nombre: '', email: '', edad: '' })
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState(null)
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(false)
  const [apiStatus, setApiStatus] = useState('verificando...')

  useEffect(() => {
    fetch('http://localhost:3001/')
      .then(r => r.json())
      .then(() => { setApiStatus('conectada ✅'); cargarUsuarios() })
      .catch(() => setApiStatus('sin conexión ❌'))
  }, [])

  async function cargarUsuarios() {
    try {
      const res = await fetch(API_URL)
      const data = await res.json()
      if (data.success) setUsuarios(data.data)
    } catch { console.error('Error al cargar usuarios') }
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (errores[name]) setErrores(prev => ({ ...prev, [name]: '' }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMensaje(null)
    const erroresDetectados = validarFormulario(form)
    if (Object.keys(erroresDetectados).length > 0) { setErrores(erroresDetectados); return }
    setCargando(true)
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, edad: Number(form.edad) }),
      })
      const data = await res.json()
      if (res.ok) {
        setMensaje({ tipo: 'exito', texto: data.message })
        setForm({ nombre: '', email: '', edad: '' })
        cargarUsuarios()
      } else {
        setMensaje({ tipo: 'error', texto: data.message })
      }
    } catch { setMensaje({ tipo: 'error', texto: 'No se pudo conectar con la API' }) }
    finally { setCargando(false) }
  }

  async function eliminarUsuario(id) {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) cargarUsuarios()
    } catch { console.error('Error al eliminar') }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Registro de Usuarios</h1>
        <p className="api-badge">API: <span>{apiStatus}</span></p>
      </header>
      <main className="main-grid">
        <section className="card form-card">
          <h2>Nuevo Usuario</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="nombre">Nombre completo</label>
              <input id="nombre" name="nombre" type="text" value={form.nombre}
                onChange={handleChange} placeholder="Ej: Juan Pérez"
                className={errores.nombre ? 'input-error' : ''} />
              {errores.nombre && <span className="error-msg">{errores.nombre}</span>}
            </div>
            <div className="field-group">
              <label htmlFor="email">Correo electrónico</label>
              <input id="email" name="email" type="email" value={form.email}
                onChange={handleChange} placeholder="Ej: juan@correo.com"
                className={errores.email ? 'input-error' : ''} />
              {errores.email && <span className="error-msg">{errores.email}</span>}
            </div>
            <div className="field-group">
              <label htmlFor="edad">Edad</label>
              <input id="edad" name="edad" type="number" value={form.edad}
                onChange={handleChange} placeholder="Ej: 25" min="1" max="120"
                className={errores.edad ? 'input-error' : ''} />
              {errores.edad && <span className="error-msg">{errores.edad}</span>}
            </div>
            {mensaje && (
              <div className={`alert alert-${mensaje.tipo}`}>{mensaje.texto}</div>
            )}
            <button type="submit" className="btn-primary" disabled={cargando}>
              {cargando ? 'Registrando...' : 'Registrar Usuario'}
            </button>
          </form>
        </section>
        <section className="card list-card">
          <h2>Usuarios registrados <span className="badge">{usuarios.length}</span></h2>
          {usuarios.length === 0 ? (
            <p className="empty-msg">No hay usuarios registrados aún.</p>
          ) : (
            <ul className="user-list">
              {usuarios.map(u => (
                <li key={u.id} className="user-item">
                  <div className="user-info">
                    <strong>{u.nombre}</strong>
                    <span>{u.email}</span>
                    <span className="age-badge">{u.edad} años</span>
                  </div>
                  <button onClick={() => eliminarUsuario(u.id)}
                    className="btn-delete" title="Eliminar">✕</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}
