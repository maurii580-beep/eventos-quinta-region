// components/Filtros.tsx
'use client';

import { 
  Search, Grid, List, X, ChevronDown,
  Clapperboard, Music, Palette, Mic, Utensils, Trophy, Sparkles,
  PartyPopper, Store, Ticket, Smile // Nuevos íconos agregados
} from 'lucide-react';

interface FiltrosProps {
  busqueda: string;
  setBusqueda: (val: string) => void;
  filtroFecha: string;
  setFiltroFecha: (val: string) => void;
  comunaSeleccionada: string;
  setComunaSeleccionada: (val: string) => void;
  soloGratis: boolean;
  setSoloGratis: (val: boolean) => void;
  categoriaSeleccionada: string;
  setCategoriaSeleccionada: (val: string) => void;
  vista: 'grid' | 'agenda';
  setVista: (val: 'grid' | 'agenda') => void;
  totalResultados: number;
  onLimpiar: () => void;
}

const COMUNAS = [
  'Todas las comunas',
  'Valparaíso',
  'Viña del Mar',
  'Quilpué',
  'Villa Alemana',
  'Concón',
  'Casablanca',
  'Quillota',
  'San Antonio'
];

const CATEGORIAS = [
  { id: 'Todas', label: 'Todas', icon: Sparkles, colores: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200' },
  { id: 'Cine', label: 'Cine', icon: Clapperboard, colores: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' },
  { id: 'Música', label: 'Música', icon: Music, colores: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
  { id: 'Teatro', label: 'Teatro', icon: Palette, colores: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100' },
  { id: 'Comedia', label: 'Comedia', icon: Mic, colores: 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100' },
  { id: 'Gastronomía', label: 'Gastronomía', icon: Utensils, colores: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100' },
  { id: 'Deporte', label: 'Deporte', icon: Trophy, colores: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
  // Nuevos filtros
  { id: 'Fiesta', label: 'Fiesta', icon: PartyPopper, colores: 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100' },
  { id: 'Feria', label: 'Feria', icon: Store, colores: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100' },
  { id: 'Festival', label: 'Festival', icon: Ticket, colores: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100' },
  { id: 'Infantil', label: 'Infantil', icon: Smile, colores: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100' },
];

export default function Filtros({
  busqueda, setBusqueda,
  filtroFecha, setFiltroFecha,
  comunaSeleccionada, setComunaSeleccionada,
  soloGratis, setSoloGratis,
  categoriaSeleccionada, setCategoriaSeleccionada,
  vista, setVista,
  totalResultados, onLimpiar
}: FiltrosProps) {
  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    filtroFecha !== 'Todos' ||
    comunaSeleccionada !== 'Todas las comunas' ||
    categoriaSeleccionada !== 'Todas' ||
    soloGratis;

  return (
    <div className="mb-5 space-y-3 sm:mb-8 sm:space-y-5">
      {/* 1. Buscador y Selector de Vista */}
      <div className="flex flex-row items-center justify-between gap-2 sm:flex-row sm:gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por artista, obra, lugar o evento..."
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda('')}
              aria-label="Borrar búsqueda"
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 self-auto rounded-xl bg-slate-100 p-1 sm:self-auto">
          <button
            type="button"
            onClick={() => setVista('grid')}
            aria-label="Vista de tarjetas"
            aria-pressed={vista === 'grid'}
            className={`min-h-11 min-w-11 rounded-lg p-2 text-xs transition-all ${vista === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setVista('agenda')}
            aria-label="Vista de agenda"
            aria-pressed={vista === 'agenda'}
            className={`min-h-11 min-w-11 rounded-lg p-2 text-xs transition-all ${vista === 'agenda' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Filtros de Fecha, Gratuito y Menú Desplegable de Comunas */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full shrink-0 items-center gap-1.5 overflow-x-auto rounded-xl bg-slate-100 p-1">
          {['Todos', 'Hoy', 'Fin de semana', 'Este mes'].map((opcion) => (
            <button
              key={opcion}
              type="button"
              onClick={() => setFiltroFecha(opcion)}
              aria-pressed={filtroFecha === opcion}
              className={`min-h-10 shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-all sm:min-h-11 sm:px-3 sm:text-xs ${filtroFecha === opcion ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {opcion}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Menú Desplegable Comunas */}
          <div className="relative flex-1 sm:flex-none">
            <label htmlFor="filtro-comuna" className="sr-only">
              Filtrar por comuna
            </label>
            <select
              id="filtro-comuna"
              value={comunaSeleccionada}
              onChange={(e) => setComunaSeleccionada(e.target.value)}
              className="min-h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-9 text-xs font-medium text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:w-48"
            >
              {COMUNAS.map((comuna) => (
                <option key={comuna} value={comuna}>{comuna}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={() => setSoloGratis(!soloGratis)}
            aria-pressed={soloGratis}
            className={`min-h-11 shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${soloGratis ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
          >
            Gratuitos
          </button>
        </div>
      </div>

      {/* 3. Recuadros de Categorías con Íconos y Colores */}
      <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {CATEGORIAS.map((cat) => {
          const Icono = cat.icon;
          const isSelected = categoriaSeleccionada === cat.id;
          
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoriaSeleccionada(cat.id)}
              aria-pressed={isSelected}
              className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-200 sm:min-h-11 sm:px-3 sm:text-xs
                ${isSelected ? cat.colores + ' shadow-sm ring-1 ring-black/5' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            >
              <Icono className={`w-3.5 h-3.5 shrink-0 ${isSelected ? '' : 'text-slate-400'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Limpiar y Contador */}
      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
        <span className="text-slate-500 font-medium">
          Mostrando <span className="text-slate-800 font-semibold">{totalResultados}</span> panoramas
        </span>
        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={onLimpiar}
            className="inline-flex min-h-11 items-center text-rose-600 hover:text-rose-700 font-semibold"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}