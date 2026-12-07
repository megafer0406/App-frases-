// Envío de correos de Pensadía desde el servidor (Vercel). La clave de Resend vive solo aquí, como Secret.
// Quien llama debe tener sesión: se verifica el token con Supabase y el correo sale solo a esa misma persona.
import { bienvenida, resumenMensual } from '../emails/plantillas.mjs'

const SUPABASE_URL = process.env.VITE_CUENTAS_URL
const SUPABASE_KEY = process.env.VITE_CUENTAS_ANON_KEY
const RESEND_KEY = process.env.RESEND_API_KEY
const APP_URL = 'https://pensadia.app'
const REMITENTE = process.env.CORREO_REMITENTE

async function usuaria(token) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
  })
  if (!r.ok) return null
  return r.json()
}

async function progreso(token, userId) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/progreso?select=datos&user_id=eq.${userId}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
  })
  if (!r.ok) return null
  const filas = await r.json()
  return filas[0]?.datos ?? null
}

async function enviar({ to, asunto, html }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: `Pensadía <${REMITENTE}>`, to: [to], subject: asunto, html }),
  })
  return r.ok
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false })
  const token = (req.headers.authorization || '').replace(/^Bearer /, '')
  if (!token || !SUPABASE_URL || !SUPABASE_KEY || !RESEND_KEY || !REMITENTE) return res.status(401).json({ ok: false })

  const user = await usuaria(token)
  if (!user?.id || !user.email) return res.status(401).json({ ok: false })

  const tipo = req.body?.tipo
  const nombre = String(user.user_metadata?.nombre ?? '').slice(0, 40)

  if (tipo === 'bienvenida') {
    const { asunto, html } = bienvenida({ nombre, enlace: APP_URL })
    const ok = await enviar({ to: user.email, asunto, html })
    return res.status(ok ? 200 : 502).json({ ok })
  }

  if (tipo === 'resumen') {
    const datos = await progreso(token, user.id)
    if (!datos) return res.status(404).json({ ok: false })
    const ahora = new Date()
    const mes = ahora.toLocaleDateString('es', { month: 'long' })
    const mesInicio = new Date(ahora.getFullYear(), ahora.getMonth(), 1)
    const lecciones = Object.values(datos.completions ?? {}).filter((c) => new Date(c.completedAt) >= mesInicio).length
    const { asunto, html } = resumenMensual({ nombre, mes, lecciones, diasDeRacha: null, enlace: APP_URL })
    const ok = await enviar({ to: user.email, asunto, html })
    return res.status(ok ? 200 : 502).json({ ok })
  }

  return res.status(400).json({ ok: false })
}
