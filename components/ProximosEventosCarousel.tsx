'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, ExternalLink, MapPin } from 'lucide-react';
import type { Evento } from '@/types/evento';
import { getImagenPorCategoria } from '@/lib/utilsEventos';

const MAX_EVENTOS = 5;

function getFechaLocalHoy(): string {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export default function ProximosEventosCarousel({ eventos }: { eventos: Evento[] }) {
  const fechaHoy = getFechaLocalHoy();
  const proximos = eventos
    .filter((evento) => evento.fecha_inicio >= fechaHoy)
    .sort((a, b) => a.fecha_inicio.localeCompare(b.fecha_inicio))
    .slice(0, MAX_EVENTOS);
  const [indiceActual, setIndiceActual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const indiceSeguro = proximos.length ? indiceActual % proximos.length : 0;

  useEffect(() => {
    if (proximos.length <= 1 || pausado) return;

    const intervalo = window.setInterval(() => {
      setIndiceActual((indice) => (indice + 1) % proximos.length);
    }, 3000);

    return () => window.clearInterval(intervalo);
  }, [proximos.length, pausado]);

  if (proximos.length === 0) return null;

  const eventoActual = proximos[indiceSeguro];
  const imagenRespaldo = getImagenPorCategoria(eventoActual.categoria);
  const moverIndice = (direccion: -1 | 1) => {
    setIndiceActual((indice) => (indice + direccion + proximos.length) % proximos.length);
  };

  return (
    <section className="mb-4 sm:mb-6" aria-label="Próximos eventos">
      <h2 className="mb-2 text-base font-extrabold tracking-tight text-slate-900 sm:mb-3 sm:text-xl">
        Próximos eventos
      </h2>

      <div
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        onFocusCapture={() => setPausado(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPausado(false);
        }}
        className="group relative isolate flex min-h-40 items-end overflow-hidden rounded-2xl bg-slate-900 text-white shadow-md sm:min-h-60"
      >
        <img
          key={eventoActual.id}
          src={eventoActual.imagen_url || imagenRespaldo}
          alt=""
          aria-hidden="true"
          loading="eager"
          fetchPriority={indiceSeguro === 0 ? 'high' : 'auto'}
          onError={(event) => {
            if (event.currentTarget.src === imagenRespaldo) {
              event.currentTarget.onerror = null;
            } else {
              event.currentTarget.src = imagenRespaldo;
            }
          }}
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-65"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/20" />

        <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2 sm:left-6 sm:right-6">
          <span className="truncate rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide backdrop-blur-sm">
            {eventoActual.categoria} · {eventoActual.comuna}
          </span>
          <span className="shrink-0 rounded-full bg-black/50 px-2.5 py-1 text-xs font-bold backdrop-blur-sm">
            {eventoActual.es_gratuito ? 'Gratis' : eventoActual.precio || 'Entrada'}
          </span>
        </div>

        {proximos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => moverIndice(-1)}
              aria-label="Evento anterior"
              className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/45 p-2 text-white transition-colors hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => moverIndice(1)}
              aria-label="Evento siguiente"
              className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/45 p-2 text-white transition-colors hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        <div className="flex w-full flex-col gap-2 px-4 pb-8 pt-14 sm:flex-row sm:items-end sm:justify-between sm:gap-3 sm:px-8 sm:pb-9 sm:pt-16">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-lg font-extrabold leading-tight sm:text-2xl">
              {eventoActual.titulo}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-200 sm:mt-2 sm:gap-x-4 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 shrink-0 text-amber-400" />
                {new Date(`${eventoActual.fecha_inicio}T00:00:00`).toLocaleDateString('es-CL', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
                {eventoActual.hora && ` · ${eventoActual.hora} hrs`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="truncate">{eventoActual.lugar}</span>
              </span>
            </div>
          </div>

          {eventoActual.link_entradas && (
            <a
              href={eventoActual.link_entradas}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900 shadow-sm transition-colors hover:bg-amber-400 sm:self-auto"
            >
              Ver evento
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {proximos.length > 1 && (
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
            {proximos.map((evento, indice) => (
              <button
                key={evento.id}
                type="button"
                onClick={() => setIndiceActual(indice)}
                aria-label={`Mostrar evento ${indice + 1}: ${evento.titulo}`}
                aria-current={indice === indiceSeguro}
                className="flex h-6 w-6 items-center justify-center rounded-full"
              >
                <span
                  className={`h-1.5 rounded-full transition-all ${
                    indice === indiceSeguro ? 'w-6 bg-amber-400' : 'w-2 bg-white/60 hover:bg-white'
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
