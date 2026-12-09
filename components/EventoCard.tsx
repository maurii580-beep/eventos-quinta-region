// components/EventoCard.tsx
'use client';

import { useState } from 'react';
import { Calendar, MapPin, ExternalLink, Share2, Check } from 'lucide-react';
import { Evento } from '@/types/evento';

interface Props {
  evento: Evento;
}

export default function EventoCard({ evento }: Props) {
  const [expandido, setExpandido] = useState(false);
  const [copiado, setCopiado] = useState(false);

  // Determinamos si la descripción es lo suficientemente larga para mostrar el botón "Ver más"
  const esDescripcionLarga = evento.descripcion && evento.descripcion.length > 95;

  const manejarCompartir = async () => {
    const urlCompartir = evento.link_entradas || window.location.href;
    const textoCompartir = `¡Mira este panorama en ${evento.comuna}! ${evento.titulo} (${evento.lugar})`;

    // Si el dispositivo soporta el menú nativo de compartir (móviles/tablets)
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

    // Respaldo para escritorio: copiar al portapapeles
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
      {/* Contenedor de Imagen */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        <img
          src={evento.imagen_url || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80'}
          alt={evento.titulo}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80';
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
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            {evento.categoria}
          </span>

          <h3 className="mt-1 text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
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
          <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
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
          </div>

          {/* Botones de Acción (Ver más detalles + Compartir) */}
          <div className="mt-4 flex items-center gap-2">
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

            <button
              type="button"
              onClick={manejarCompartir}
              title="Compartir panorama"
              className={`${
                evento.link_entradas ? 'px-3.5' : 'w-full justify-center px-4'
              } inline-flex items-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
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