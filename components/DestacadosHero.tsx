'use client';

import { Calendar, ExternalLink, MapPin, Sparkles } from 'lucide-react';
import type { Evento } from '@/types/evento';
import { getImagenPorCategoria } from '@/lib/utilsEventos';

export default function DestacadosHero({ eventos }: { eventos: Evento[] }) {
  const destacados = eventos.filter((evento) => evento.destacado).slice(0, 3);

  if (destacados.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
          <Sparkles className="w-4 h-4" />
        </div>
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
          Destacados de la Semana
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {destacados.map((evento) => {
          const imagenRespaldo = getImagenPorCategoria(evento.categoria);

          return (
            <article
              key={evento.id}
              className="group relative rounded-2xl overflow-hidden bg-slate-900 text-white shadow-md hover:shadow-xl transition-all flex flex-col justify-end min-h-[240px]"
            >
              <img
                src={evento.imagen_url || imagenRespaldo}
                alt={evento.titulo}
                onError={(e) => {
                  if (e.currentTarget.src === imagenRespaldo) {
                    e.currentTarget.onerror = null;
                  } else {
                    e.currentTarget.src = imagenRespaldo;
                  }
                }}
                className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950 shadow-sm">
                  Imperdible · {evento.comuna}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-black/60 backdrop-blur-sm">
                  {evento.es_gratuito ? 'Gratis' : evento.precio || 'Entrada'}
                </span>
              </div>

              <div className="relative p-5 z-10">
                <h3 className="font-bold text-base sm:text-lg leading-snug line-clamp-2 group-hover:text-amber-300 transition-colors">
                  {evento.titulo}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    {new Date(`${evento.fecha_inicio}T00:00:00`).toLocaleDateString('es-CL', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    {evento.lugar}
                  </span>
                </div>

                {evento.link_entradas && (
                  <a
                    href={evento.link_entradas}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 backdrop-blur-sm px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>Ver panorama</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
