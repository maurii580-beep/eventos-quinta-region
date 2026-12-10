import type { Evento } from '@/types/evento';

const URL_WEB_TURISMO = process.env.NEXT_PUBLIC_TURISMO_URL?.trim();
const URL_WEB_TURISMO_DEFAULT = 'https://nomadatour.cl';
const ZONA_HORARIA = 'America/Santiago';
const IMAGEN_RESPALDO =
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80';

function getPartesFecha(fecha: Date, zonaHoraria: string) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: zonaHoraria,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(fecha);

  return Object.fromEntries(
    partes
      .filter((parte) => parte.type !== 'literal')
      .map((parte) => [parte.type, Number(parte.value)]),
  ) as Record<'year' | 'month' | 'day' | 'hour' | 'minute' | 'second', number>;
}

function getFechaEvento(fecha: string, hora?: string): Date {
  const partesFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!partesFecha) {
    throw new Error(`Fecha de evento inválida: ${fecha}`);
  }

  const [, anioTexto, mesTexto, diaTexto] = partesFecha;
  const anio = Number(anioTexto);
  const mes = Number(mesTexto);
  const dia = Number(diaTexto);
  const fechaValidada = new Date(Date.UTC(anio, mes - 1, dia));

  if (
    fechaValidada.getUTCFullYear() !== anio ||
    fechaValidada.getUTCMonth() !== mes - 1 ||
    fechaValidada.getUTCDate() !== dia
  ) {
    throw new Error(`Fecha de evento inválida: ${fecha}`);
  }

  const partesHora = hora ? /^(\d{1,2}):(\d{2})/.exec(hora) : null;
  if (hora && !partesHora) {
    throw new Error(`Hora de evento inválida: ${hora}`);
  }

  const horas = partesHora ? Number(partesHora[1]) : 19;
  const minutos = partesHora ? Number(partesHora[2]) : 0;
  if (horas > 23 || minutos > 59) {
    throw new Error(`Hora de evento inválida: ${hora}`);
  }

  const fechaLocalComoUtc = Date.UTC(anio, mes - 1, dia, horas, minutos);
  let instanteUtc = fechaLocalComoUtc;

  for (let intento = 0; intento < 3; intento += 1) {
    const partesZona = getPartesFecha(new Date(instanteUtc), ZONA_HORARIA);
    const zonaComoUtc = Date.UTC(
      partesZona.year,
      partesZona.month - 1,
      partesZona.day,
      partesZona.hour,
      partesZona.minute,
      partesZona.second,
    );
    const ajuste = fechaLocalComoUtc - zonaComoUtc;
    instanteUtc += ajuste;
    if (ajuste === 0) break;
  }

  const resultado = new Date(instanteUtc);
  const partesFinales = getPartesFecha(resultado, ZONA_HORARIA);
  if (
    partesFinales.year !== anio ||
    partesFinales.month !== mes ||
    partesFinales.day !== dia ||
    partesFinales.hour !== horas ||
    partesFinales.minute !== minutos
  ) {
    throw new Error(`La hora ${hora} no existe en la zona horaria ${ZONA_HORARIA}`);
  }

  return resultado;
}

function formatoFechaCalendario(fecha: Date): string {
  return fecha.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escaparTextoICS(texto: string): string {
  return texto
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\n|\r/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function getUrlWebTurismo(): string | undefined {
  const url = new URL(URL_WEB_TURISMO || URL_WEB_TURISMO_DEFAULT);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('NEXT_PUBLIC_TURISMO_URL debe usar http o https.');
  }

  return url.toString().replace(/\/+$/, '');
}

export function getEnlaceTurismoComuna(comuna: string): string | undefined {
  if (!URL_WEB_TURISMO) return undefined;

  const urlBase = getUrlWebTurismo();
  if (!urlBase) return undefined;

  const slugComuna = comuna
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, '-');

  return `${urlBase}/destinos/${slugComuna}`;
}

export function getImagenPorCategoria(categoria: string): string {
  const normalizar = (valor: string) =>
    valor
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  const imagenes: Record<string, string> = {
    cine: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
    musica: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    teatro: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=800&q=80',
    comedia: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=800&q=80',
    gastronomia: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    deporte: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
    fiesta: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
    feria: 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=800&q=80',
    festival: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80',
    infantil: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=80',
  };

  return imagenes[normalizar(categoria)] || IMAGEN_RESPALDO;
}

export function getGoogleCalendarUrl(evento: Evento): string {
  const inicio = getFechaEvento(evento.fecha_inicio, evento.hora);
  const fin = new Date(inicio.getTime() + 2 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: evento.titulo,
    dates: `${formatoFechaCalendario(inicio)}/${formatoFechaCalendario(fin)}`,
    details: `${evento.descripcion || ''}\n\nMás info: ${evento.link_entradas || ''}`,
    location: `${evento.lugar}, ${evento.comuna}, Región de Valparaíso`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function descargarArchivoICS(evento: Evento): void {
  const inicio = getFechaEvento(evento.fecha_inicio, evento.hora);
  const fin = new Date(inicio.getTime() + 2 * 60 * 60 * 1000);
  const detalles = [evento.descripcion, evento.link_entradas && `Más info: ${evento.link_entradas}`]
    .filter(Boolean)
    .join('\n\n');
  const contenidoICS = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cartelera Quinta Region//ES',
    'BEGIN:VEVENT',
    `UID:${escaparTextoICS(evento.slug || evento.id)}@eventos-quinta-region`,
    `DTSTAMP:${formatoFechaCalendario(new Date())}`,
    `SUMMARY:${escaparTextoICS(evento.titulo)}`,
    `DTSTART:${formatoFechaCalendario(inicio)}`,
    `DTEND:${formatoFechaCalendario(fin)}`,
    `LOCATION:${escaparTextoICS(`${evento.lugar}, ${evento.comuna}`)}`,
    `DESCRIPTION:${escaparTextoICS(detalles)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([contenidoICS], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const nombreArchivo = (evento.slug || 'evento').replace(/[^a-zA-Z0-9_-]/g, '-');
  link.href = url;
  link.download = `${nombreArchivo}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
