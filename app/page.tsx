// app/page.tsx
import { Suspense } from 'react';
import { Compass, ExternalLink } from 'lucide-react';
import { getEventosPublicados } from '@/services/eventos';
import EventosContainer from '@/components/EventosContainer';
import FechaChile from '@/components/FechaChile';
import { getUrlWebTurismo } from '@/lib/utilsEventos';

// Componente asíncrono que consulta Supabase
async function ListaEventos() {
  const eventos = await getEventosPublicados();
  return <EventosContainer eventosIniciales={eventos} />;
}

export default function HomePage() {
  const urlTurismo = getUrlWebTurismo();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header & Hero */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-start gap-2 px-3 py-3 sm:flex sm:justify-between sm:gap-6 sm:px-4 sm:py-12">
          <div className="min-w-0">
            {urlTurismo && (
              <a
                href={urlTurismo}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-2.5 py-1.5 text-[10px] font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:mb-4 sm:gap-2 sm:px-4 sm:py-2 sm:text-xs"
              >
                <Compass className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Conoce lugares para visitar en Nomada Tour
                <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </a>
            )}
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              Eventos y actividades en la V Región.
            </h1>
            <p className="mt-1 max-w-xl text-xs text-slate-600 sm:mt-2 sm:text-base">
              Cartelera actualizada diariamente con conciertos, cultura, ferias y actividades en Viña, Valpo, Quilpué y alrededores.
            </p>
          </div>
          <FechaChile />
        </div>
      </header>

      {/* Contenido envuelto en Suspense */}
      <main className="mx-auto max-w-6xl px-3 py-3 sm:px-4 sm:py-8">
        <Suspense
          fallback={
            <div className="text-center py-20">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-indigo-600 border-r-transparent align-[-0.125em]"></div>
              <p className="mt-4 text-sm text-slate-500 font-medium">Cargando panoramas de la región...</p>
            </div>
          }
        >
          <ListaEventos />
        </Suspense>
      </main>
    </div>
  );
}