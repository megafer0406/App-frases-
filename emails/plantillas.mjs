// Plantillas de correo de Pensadía (Fase 1). Diseño: paleta Amanecer, letra del logo, botón terracota.
// Cada función devuelve { asunto, html }. Nada de promesas que la app no cumple.

const COLOR = {
  fondo: '#faf6ef',
  tarjeta: '#fffdf9',
  tinta: '#1f3d38',
  tenue: '#586863',
  terracota: '#af4b2b',
  sol: '#e8a55b',
  linea: '#e6dccd',
}
const SOPORTE = process.env.VITE_CONTACTO_EMAIL || ''

/** Símbolo del sol sobre el horizonte, en SVG inline (funciona en la mayoría de clientes de correo). */
function sol(size = 44) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" style="display:block">
    <path d="M14 38 A18 18 0 0 1 50 38 Z" fill="${COLOR.sol}"/>
    <line x1="8" y1="38" x2="56" y2="38" stroke="${COLOR.tinta}" stroke-width="4" stroke-linecap="round"/>
    <line x1="20" y1="46" x2="44" y2="46" stroke="${COLOR.tinta}" stroke-opacity="0.45" stroke-width="4" stroke-linecap="round"/>
  </svg>`
}

function boton(texto, href) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px auto 8px">
    <tr><td style="background:${COLOR.terracota};border-radius:18px">
      <a href="${href}" style="display:inline-block;padding:16px 34px;color:#ffffff;font:700 16px Manrope,Arial,sans-serif;text-decoration:none;border-radius:18px">${texto}</a>
    </td></tr></table>`
}

/** Envoltorio común: encabezado con el sol, tarjeta central y pie con soporte. */
function marco({ preheader, titulo, cuerpo, pie = '' }) {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titulo}</title></head>
<body style="margin:0;background:${COLOR.fondo};">
<span style="display:none;max-height:0;overflow:hidden">${preheader}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLOR.fondo};padding:32px 12px">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
    <tr><td align="center" style="padding:8px 0 24px">
      ${sol(44)}
      <div style="font:400 30px 'DM Serif Display',Georgia,serif;color:${COLOR.tinta};margin-top:10px">Pensadía</div>
      <div style="font:italic 15px Georgia,serif;color:${COLOR.terracota};margin-top:2px">Cinco minutos. Otra mente.</div>
    </td></tr>
    <tr><td style="background:${COLOR.tarjeta};border:1px solid ${COLOR.linea};border-radius:24px;padding:36px 32px">
      ${cuerpo}
    </td></tr>
    <tr><td align="center" style="padding:24px 12px;font:14px/1.6 Manrope,Arial,sans-serif;color:${COLOR.tenue}">
      ${pie}
      Escríbenos a <a href="mailto:${SOPORTE}" style="color:${COLOR.terracota}">${SOPORTE}</a> si tienes cualquier duda.
    </td></tr>
  </table>
</td></tr></table>
</body></html>`
}

const p = (texto) =>
  `<p style="margin:0 0 16px;font:17px/1.6 Manrope,Arial,sans-serif;color:${COLOR.tinta}">${texto}</p>`
const h1 = (texto) =>
  `<h1 style="margin:0 0 16px;font:400 28px/1.2 'DM Serif Display',Georgia,serif;color:${COLOR.tinta}">${texto}</h1>`

/** 1. Confirmación de correo (reemplaza el de Supabase, en español). */
export function confirmacion({ nombre = '', enlace }) {
  return {
    asunto: 'Confirma tu correo para empezar',
    html: marco({
      preheader: 'Un clic y tu cuenta queda lista.',
      titulo: 'Confirma tu correo',
      cuerpo: `${h1(`Hola${nombre ? ', ' + nombre : ''}.`)}
        ${p('Solo falta confirmar tu correo para entrar a Pensadía y empezar tu primera lección.')}
        ${boton('Confirmar mi correo', enlace)}
        ${p(`<span style="font-size:14px;color:${COLOR.tenue}">Si no creaste esta cuenta, puedes ignorar este correo.</span>`)}`,
    }),
  }
}

/** 2. Bienvenida: se envía al confirmar la cuenta. */
export function bienvenida({ nombre = '', enlace }) {
  return {
    asunto: 'Bienvenida a Pensadía: tu primera lección te espera',
    html: marco({
      preheader: 'Cinco minutos al día para pensar mejor.',
      titulo: 'Bienvenida',
      cuerpo: `${h1(`Qué bueno que estás aquí${nombre ? ', ' + nombre : ''}.`)}
        ${p('Pensadía son lecciones de cinco minutos sobre historia, filosofía, liderazgo, dinero y cómo pensamos.')}
        ${p('Cada lección tiene tres tarjetas cortas, un par de preguntas para comprobar lo que aprendiste y una acción para hoy.')}
        ${boton('Ir a mi primera lección', enlace)}
        ${p(`<span style="font-size:14px;color:${COLOR.tenue}">Tus primeras lecciones son gratis. Puedes cambiar tu horario de lección cuando quieras, desde tu perfil.</span>`)}`,
    }),
  }
}

/** 3. Recordatorio diario, a la hora que eligió la persona. Incluye cómo dejar de recibirlos. */
export function recordatorioDiario({ nombre = '', tituloLeccion, enlace, enlaceBajaRecordatorios }) {
  return {
    asunto: `Tu lección de hoy: ${tituloLeccion}`,
    html: marco({
      preheader: `Son cinco minutos. ${tituloLeccion}.`,
      titulo: 'Tu lección de hoy',
      cuerpo: `${h1(`Hoy toca: ${tituloLeccion}`)}
        ${p(`Buen momento para tu lección${nombre ? ', ' + nombre : ''}. Son cinco minutos.`)}
        ${boton('Empezar mi lección', enlace)}`,
      pie: `<a href="${enlaceBajaRecordatorios}" style="color:${COLOR.tenue}">Dejar de recibir recordatorios</a><br><br>`,
    }),
  }
}

/** 4. Resumen mensual: lo que aprendió y por qué vale la pena seguir. */
export function resumenMensual({ nombre = '', mes, lecciones, diasDeRacha, enlace }) {
  return {
    asunto: `Tu mes en Pensadía: ${lecciones} ideas en ${mes}`,
    html: marco({
      preheader: `Racha de ${diasDeRacha} días. Así va tu progreso.`,
      titulo: 'Tu resumen del mes',
      cuerpo: `${h1(`Tu ${mes}${nombre ? ', ' + nombre : ''}`)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 20px">
          <tr>
            <td align="center" style="padding:18px;background:${COLOR.fondo};border-radius:18px">
              <div style="font:400 40px 'DM Serif Display',Georgia,serif;color:${COLOR.terracota}">${lecciones}</div>
              <div style="font:14px Manrope,Arial,sans-serif;color:${COLOR.tenue}">lecciones</div>
            </td>
            ${diasDeRacha == null ? '' : `<td width="12"></td>
            <td align="center" style="padding:18px;background:${COLOR.fondo};border-radius:18px">
              <div style="font:400 40px 'DM Serif Display',Georgia,serif;color:${COLOR.terracota}">${diasDeRacha}</div>
              <div style="font:14px Manrope,Arial,sans-serif;color:${COLOR.tenue}">días de racha</div>
            </td>`}
          </tr>
        </table>
        ${p('Cada mes que sigues, se acumula algo que se queda. Sigue así.')}
        ${boton('Ver mi progreso', enlace)}`,
    }),
  }
}
