'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Sparkles } from 'lucide-react';

const ZONA_HORARIA_CHILE = 'America/Santiago';

const celebracionesFijas: Record<string, string> = {
  '01-01': 'Año Nuevo',
  '03-08': 'Día Internacional de la Mujer',
  '05-01': 'Día del Trabajador',
  '05-21': 'Día de las Glorias Navales',
  '05-24': 'Día del Completo',
  '08-20': 'Día de la Papa Frita',
  '09-18': 'Fiestas Patrias',
  '09-19': 'Día de las Glorias del Ejército',
  '10-31': 'Día de las Iglesias Evangélicas y Protestantes',
  '11-01': 'Día de Todos los Santos',
  '12-03': 'Día de la Secretaria',
  '12-08': 'Día de la Inmaculada Concepción',
  '12-25': 'Navidad',
  '12-15': 'Día del Otaku · Día del Cupcake',
};

function obtenerCelebraciones(year: number, month: number, day: number) {
  const clave = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const celebraciones = [celebracionesFijas[clave]];

  if (month === 5 && day === 8 + ((7 - new Date(Date.UTC(year, 4, 1)).getUTCDay()) % 7)) {
    celebraciones.push('Día de la Madre');
  }

  if (month === 6 && day === 15 + ((7 - new Date(Date.UTC(year, 5, 1)).getUTCDay()) % 7)) {
    celebraciones.push('Día del Padre');
  }

  if (month === 8 && day === 8 + ((7 - new Date(Date.UTC(year, 7, 1)).getUTCDay()) % 7)) {
    celebraciones.push('Día del Niño');
  }

  return celebraciones.filter(Boolean).join(' · ');
}

function obtenerFechaChile(now: Date) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA_CHILE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const obtenerParte = (tipo: string) => partes.find((parte) => parte.type === tipo)?.value ?? '';
  const year = Number(obtenerParte('year'));
  const month = Number(obtenerParte('month'));
  const day = Number(obtenerParte('day'));
  const fechaISO = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const fechaTexto = new Intl.DateTimeFormat('es-CL', {
    timeZone: ZONA_HORARIA_CHILE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  return {
    fechaISO,
    fechaTexto: fechaTexto.charAt(0).toLocaleUpperCase('es-CL') + fechaTexto.slice(1),
    celebraciones: obtenerCelebraciones(year, month, day),
  };
}

export default function FechaChile() {
  const [ahora, setAhora] = useState<Date | null>(null);

  useEffect(() => {
    const actualizarFecha = () => setAhora(new Date());
    actualizarFecha();

    const intervalo = window.setInterval(actualizarFecha, 60_000);
    return () => window.clearInterval(intervalo);
  }, []);

  const fecha = ahora ? obtenerFechaChile(ahora) : null;

  return (
    <aside
      aria-label="Fecha y celebraciones en Chile"
      aria-live="polite"
      className="w-full shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:w-64"
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800">
        <CalendarDays className="h-4 w-4" />
        Hoy en Chile
      </div>

      <time
        dateTime={fecha?.fechaISO}
        className="mt-2 block text-sm font-semibold text-slate-800"
      >
        {fecha?.fechaTexto ?? 'Cargando fecha...'}
      </time>

      <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-slate-600">
        {fecha?.celebraciones ? (
          <>
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span>{fecha.celebraciones}</span>
          </>
        ) : (
          <span>
            {fecha ? 'Sin celebraciones destacadas hoy.' : 'Buscando celebraciones...'}
          </span>
        )}
      </p>
    </aside>
  );
}
