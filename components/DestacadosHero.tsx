'use client';

import { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Sparkles,
} from 'lucide-react';
import type { Evento } from '@/types/evento';
import { getImagenPorCategoria } from '@/lib/utilsEventos';

export default function DestacadosHero({ eventos }: { eventos: Evento[] }) {
  const destacados = eventos.filter((evento) => evento.destacado);
  const [indiceActual, setIndiceActual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const indiceSeguro = destacados.length ? indiceActual % destacados.length : 0;

  useEffect(() => {
    if (destacados.length <= 1 || pausado) return;

    const intervalo = setInterval(() => {
      setIndiceActual((prev) => (prev + 1) % destacados.length);
    }, 5000);

    return () => clearInterval(intervalo);
  }, [destacados.length, pausado]);

  if (destacados.length === 0) return null;

  const anterior = () => {
    setIndiceActual((prev) => (prev - 1 + destacados.length) % destacados.length);
  };

  const siguiente = () => {
    setIndiceActual((prev) => (prev + 1) % destacados.length);
  };

  const eventoActual = destacados[indiceSeguro];
  const fallbackImg = getImagenPorCategoria(eventoActual.categoria);

  return (
    <section className="mb-4 sm:mb-6" aria-label="Destacados de la Semana">
      <div
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        className="group relative h-[160px] w-full overflow-hidden rounded-2xl bg-slate-900 text-white shadow-md sm:h-[250px]"
      >
        <img
          key={eventoActual.id}
          src={eventoActual.imagen_url || fallbackImg}
          alt={eventoActual.titulo}
          onError={(e) => {
            if (e.currentTarget.src === fallbackImg) {
              e.currentTarget.onerror = null;
            } else {
              e.currentTarget.src = fallbackImg;
            }
          }}
          className="absolute inset-0 w-full h-full object-cover opacity-75 transition-all duration-500"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/20" />

        <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between z-10">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950 shadow-sm">
            <Sparkles className="w-3 h-3" />
            Destacado · {eventoActual.comuna}
          </span>

          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-black/60 backdrop-blur-sm">
            {eventoActual.es_gratuito ? 'Gratis' : eventoActual.precio || 'Entrada'}
          </span>
        </div>

        {destacados.length > 1 && (
          <>
            <button
              type="button"
              onClick={anterior}
              aria-label="Anterior"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-black/40 hover:bg-black/75 text-white/90 hover:text-white backdrop-blur-sm transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={siguiente}
              aria-label="Siguiente"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-black/40 hover:bg-black/75 text-white/90 hover:text-white backdrop-blur-sm transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="absolute bottom-6 left-3 right-3 z-10 flex flex-col justify-between gap-1 sm:bottom-7 sm:left-6 sm:right-6 sm:flex-row sm:items-end sm:gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-base font-extrabold leading-tight sm:text-2xl">
              {eventoActual.titulo}
            </h2>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-200 sm:gap-3 sm:text-xs">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                {new Date(`${eventoActual.fecha_inicio}T00:00:00`).toLocaleDateString('es-CL', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
                {eventoActual.hora ? ` · ${eventoActual.hora} hrs` : ''}
              </span>

              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                {eventoActual.lugar}
              </span>
            </div>
          </div>

          {eventoActual.link_entradas && (
            <a
              href={eventoActual.link_entradas}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start sm:self-end shrink-0 inline-flex items-center gap-1.5 text-xs font-bold bg-white text-slate-900 hover:bg-amber-400 px-3.5 py-2 rounded-xl transition-colors shadow-sm"
            >
              <span>Ver panorama</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {destacados.length > 1 && (
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
            {destacados.map((evento, indice) => (
              <button
                key={evento.id}
                type="button"
                onClick={() => setIndiceActual(indice)}
                aria-label={`Ir al destacado ${indice + 1}`}
                aria-current={indice === indiceSeguro}
                className="flex h-6 w-6 items-center justify-center rounded-full"
              >
                <span
                  className={`h-1.5 rounded-full transition-all ${
                    indice === indiceSeguro
                      ? 'w-6 bg-amber-400'
                      : 'w-2 bg-white/50 hover:bg-white/80'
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
