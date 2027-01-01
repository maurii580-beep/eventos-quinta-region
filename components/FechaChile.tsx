'use client';

import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

const ZONA_HORARIA_CHILE = 'America/Santiago';

const celebracionesFijas: Record<string, string> = {
  '01-01': 'Año Nuevo',
  '06-01': 'Día de los Reyes Magos',
  '14-01': 'Día del Orgullo Friki',
  '14-02': 'Día de San Valentín',
  '08-03': 'Día Internacional de la Mujer',
  '01-05': 'Día del Trabajador',
  '10-05': 'Día Oficial de la Madre',
  '21-05': 'Día de las Glorias Navales',
  '24-05': 'Día del Completo',
  '29-06': 'Día del Pisco Sour',
  '16-07': 'Día del Helado',
  '20-08': 'Día de la Papa Frita',
  '18-09': 'Fiestas Patrias',
  '19-09': 'Día de las Glorias del Ejército',
  '31-10': 'Día de las Iglesias Evangélicas y Protestantes',
  '01-11': 'Día de Todos los Santos',
  '03-12': 'Día de la Secretaria',
  '08-12': 'Día de la Inmaculada Concepción',
  '15-12': 'Día del Otaku · Día del Cupcake',
  '16-12': 'Día del Chocolate',
  '17-12': 'Día del Juguete',
  '18-12': 'Día del Orgullo Nerd',
  '19-12': 'Día Nacional Contra el Femicidio',
  '20-12': 'Día del Árbol',
  '21-12': 'Día del Abrazo',
  '22-12': 'Día del Mago',
  '23-12': 'Día del Regalo',
  '24-12': 'Nochebuena',
  '25-12': 'Navidad',
  '26-12': 'Día del Boxeador',
  '27-12': 'Día del Cine',
  '28-12': 'Día de los Santos Inocentes',
  '29-12': 'Día del Pijama',
  '30-12': 'Día del Cómic',
  '31-12': 'Día de la Nochevieja'

};

function obtenerCelebraciones(year: number, month: number, day: number) {
  const clave = `${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}`;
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
  const fechaTexto = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;

  return {
    fechaISO,
    fechaTexto,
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
      className="w-[104px] shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-2 text-right shadow-sm sm:w-64 sm:rounded-2xl sm:p-4 sm:text-left"
    >
      <time
        dateTime={fecha?.fechaISO}
        className="block text-xs font-semibold text-slate-800 sm:text-sm"
      >
        {fecha?.fechaTexto ?? 'Cargando fecha...'}
      </time>

      <p className="mt-1 flex items-start justify-end gap-1 text-[10px] leading-tight text-slate-600 sm:mt-2 sm:justify-start sm:gap-1.5 sm:text-xs sm:leading-relaxed">
        {fecha?.celebraciones ? (
          <>
            <Sparkles className="mt-0.5 hidden h-3.5 w-3.5 shrink-0 text-amber-500 sm:block" />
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
