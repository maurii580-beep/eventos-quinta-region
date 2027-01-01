// components/EventoCard.tsx
'use client';

import { useState } from 'react';
import {
  Calendar,
  MapPin,
  ExternalLink,
  Share2,
  Check,
  CalendarPlus,
  Compass,
} from 'lucide-react';
import type { Evento } from '@/types/evento';
import {
  descargarArchivoICS,
  getEnlaceTurismoComuna,
  getGoogleCalendarUrl,
  getImagenPorCategoria,
} from '@/lib/utilsEventos';

interface Props {
  evento: Evento;
}

export default function EventoCard({ evento }: Props) {
  const [expandido, setExpandido] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [menuCalendario, setMenuCalendario] = useState(false);

  const esDescripcionLarga = evento.descripcion && evento.descripcion.length > 95;
  const imagenRespaldo = getImagenPorCategoria(evento.categoria);
  const imagen = evento.imagen_url || imagenRespaldo;
  const enlaceTurismo = getEnlaceTurismoComuna(evento.comuna);

  const manejarCompartir = async () => {
    const urlCompartir = evento.link_entradas || window.location.href;
    const textoCompartir = `¡Mira este panorama en ${evento.comuna}! ${evento.titulo} (${evento.lugar})`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: evento.titulo,
          text: textoCompartir,
          url: urlCompartir,
        });
        return;
      } catch (err) {
        // Si el usuario cancela el menú nativo, no hacemos nada
        if ((err as Error).name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${textoCompartir} - ${urlCompartir}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch (err) {
      console.error('Error al copiar enlace:', err);
    }
  };

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col">
      {/* Contenedor de Imagen con fallback por categoría */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        <img
          src={imagen}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-xl"
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src === imagenRespaldo) {
              e.currentTarget.onerror = null;
            } else {
              e.currentTarget.src = imagenRespaldo;
            }
          }}
        />
        <img
          src={imagen}
          alt={evento.titulo}
          className="relative z-10 h-full w-full object-contain"
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src === imagenRespaldo) {
              e.currentTarget.onerror = null;
            } else {
              e.currentTarget.src = imagenRespaldo;
            }
          }}
        />

        {/* Badge: Gratuito o Precio */}
        <div className="absolute top-3 right-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm ${
              evento.es_gratuito
                ? 'bg-emerald-500 text-white'
                : 'bg-white/95 text-slate-800 backdrop-blur-sm'
            }`}
          >
            {evento.es_gratuito ? 'Gratis' : evento.precio || 'Con Entrada'}
          </span>
        </div>

        {/* Badge: Comuna */}
        <div className="absolute bottom-3 left-3">
          <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-black/60 text-white backdrop-blur-sm">
            {evento.comuna}
          </span>
        </div>
      </div>

      {/* Contenido */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            {evento.categoria}
          </span>

          <h3 className="mt-1 text-base font-bold text-slate-900 transition-colors group-hover:text-indigo-600 sm:text-lg">
            {evento.titulo}
          </h3>

          {/* Descripción expandible */}
          {evento.descripcion && (
            <div className="mt-2">
              <p
                className={`text-sm text-slate-600 leading-relaxed ${
                  expandido ? '' : 'line-clamp-2'
                }`}
              >
                {evento.descripcion}
              </p>

              {esDescripcionLarga && (
                <button
                  type="button"
                  onClick={() => setExpandido(!expandido)}
                  className="mt-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 focus:outline-none"
                >
                  {expandido ? 'Ver menos' : 'Ver más'}
                </button>
              )}
            </div>
          )}
        </div>

        <div>
          {/* Metadatos (Fecha y Lugar) */}
          <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500 sm:mt-5 sm:pt-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                {new Date(evento.fecha_inicio + 'T00:00:00').toLocaleDateString('es-CL', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
                {evento.hora ? ` • ${evento.hora} hrs` : ''}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{evento.lugar}</span>
            </div>

            {enlaceTurismo && (
              <div className="pt-1">
                <a
                  href={enlaceTurismo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-700 hover:text-teal-900 bg-teal-50/70 hover:bg-teal-50 px-2.5 py-1 rounded-lg transition-colors"
                >
                  <Compass className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>¿Vas a {evento.comuna}? Descubre qué visitar cerca</span>
                </a>
              </div>
            )}
          </div>

          {/* Botones de Acción (Detalles + Calendario + Compartir) */}
          <div className="relative mt-3 flex items-center gap-2 sm:mt-4">
            {evento.link_entradas && (
              <a
                href={evento.link_entradas}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-indigo-600 hover:text-white transition-colors"
              >
                <span>Ver más detalles</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuCalendario(!menuCalendario)}
                title="Agregar a mi calendario"
                aria-expanded={menuCalendario}
                className="p-2.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
              >
                <CalendarPlus className="w-4 h-4" />
              </button>

              {menuCalendario && (
                <div
                  onMouseLeave={() => setMenuCalendario(false)}
                  className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-20 text-xs"
                >
                  <a
                    href={getGoogleCalendarUrl(evento)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuCalendario(false)}
                    className="block px-3.5 py-2 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 font-medium"
                  >
                    Google Calendar
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      descargarArchivoICS(evento);
                      setMenuCalendario(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 font-medium"
                  >
                    Apple / Outlook (.ics)
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={manejarCompartir}
              title="Compartir panorama"
              className={`${
                evento.link_entradas ? 'p-2.5' : 'flex-1 justify-center py-2.5 px-4'
              } inline-flex items-center gap-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                copiado
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-indigo-600'
              }`}
            >
              {copiado ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  {!evento.link_entradas && <span>Enlace copiado</span>}
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  {!evento.link_entradas && <span>Compartir panorama</span>}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}