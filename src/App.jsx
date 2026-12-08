import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db/database';
import QuickCapture from './components/QuickCapture';
import CalendarioPagos from './components/CalendarioPagos';
import Dashboard from './components/Dashboard';
import Charts from './components/Charts';
import ExportButtons from './components/ExportButtons';
import PlanLiberacion from './components/PlanLiberacion';
import OnboardingModal from './components/OnboardingModal';
import FeedbackModal from './components/FeedbackModal';
import {
  LayoutDashboard,
  PlusCircle,
  CreditCard,
  PieChart,
  ShieldAlert,
  MessageSquareHeart
} from 'lucide-react';

export default function App() {
  const [vista, setVista] = useState('dashboard');
  const [feedbackAbierto, setFeedbackAbierto] = useState(false);
  const [mesSeleccionado, setMesSeleccionado] = useState(() =>
    new Date().toISOString().slice(0, 7)
  );

  const perfil = useLiveQuery(() => db.perfil.get('usuario'), [], 'cargando');
  const categorias = useLiveQuery(() => db.categorias.toArray(), []) || [];
  const compromisos = useLiveQuery(() => db.compromisos.toArray(), []) || [];
  const todasTransacciones = useLiveQuery(() => db.transacciones.toArray(), []) || [];

  const transaccionesMes = todasTransacciones.filter((t) =>
    t.fecha?.startsWith(mesSeleccionado)
  );

  const mostrarOnboarding = perfil !== 'cargando' && (!perfil || !perfil.onboardingCompleto);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Bienvenida para nuevos usuarios (Familia y Amigos) */}
      {mostrarOnboarding && <OnboardingModal />}

      {/* Modal de Sugerencias / Feedback */}
      <FeedbackModal
        abierto={feedbackAbierto}
        onClose={() => setFeedbackAbierto(false)}
        nombreUsuario={perfil && perfil !== 'cargando' ? perfil.nombre : ''}
      />

      {/* Barra Superior Moderna */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-extrabold tracking-tight truncate">
                {perfil && perfil !== 'cargando' && perfil.nombre
                  ? `Hola, ${perfil.nombre}`
                  : 'Mis Gastos'}
              </h1>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300">
                Beta
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              {perfil?.modo === 'demo' ? 'Modo Demo • Datos de ejemplo' : 'Control Personal • 100% Privado'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <input
              type="month"
              value={mesSeleccionado}
              onChange={(e) => setMesSeleccionado(e.target.value)}
              className="w-[168px] shrink-0 bg-slate-800 text-white text-[11px] sm:text-xs font-medium px-2 py-1.5 rounded-lg border border-slate-700"
            />

            <ExportButtons
              transacciones={transaccionesMes}
              categorias={categorias}
              compromisos={compromisos}
              mesSeleccionado={mesSeleccionado}
            />

            <button
              onClick={() => setFeedbackAbierto(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-extrabold transition shadow-sm"
              title="Enviar sugerencia o reportar mejora"
            >
              <MessageSquareHeart className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Opinar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="max-w-3xl mx-auto px-3.5 py-4 pb-28">
        {vista === 'dashboard' && (
          <Dashboard
            transacciones={transaccionesMes}
            categorias={categorias}
            compromisos={compromisos}
            mesSeleccionado={mesSeleccionado}
            onNavigate={setVista}
          />
        )}

        {vista === 'captura' && (
          <QuickCapture
            categorias={categorias}
            compromisos={compromisos}
            onSaved={() => setVista('dashboard')}
          />
        )}

        {vista === 'compromisos' && (
          <CalendarioPagos
            compromisos={compromisos}
            categorias={categorias}
            transacciones={todasTransacciones}
            onGoAdd={() => setVista('rescate')}
          />
        )}

        {vista === 'rescate' && <PlanLiberacion compromisos={compromisos} />}

        {vista === 'graficas' && (
          <Charts transacciones={transaccionesMes} categorias={categorias} />
        )}
      </main>

      {/* Navegación Inferior Móvil estilo App Nativa */}
      <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200 z-30 pb-safe shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
        <div className="max-w-3xl mx-auto flex flex-row items-center justify-between px-1">
          {[
            { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
            { id: 'captura', label: 'Capturar', icon: PlusCircle },
            { id: 'compromisos', label: 'Pagos', icon: CreditCard },
            { id: 'rescate', label: 'Deudas', icon: ShieldAlert },
            { id: 'graficas', label: 'Gráficas', icon: PieChart }
          ].map((item) => {
            const Icon = item.icon;
            const activo = vista === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setVista(item.id)}
                className={`flex-1 flex flex-col items-center justify-center py-2 text-[11px] font-semibold transition ${
                  activo ? 'text-slate-950' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <div
                  className={`px-3 py-1 rounded-full mb-0.5 transition ${
                    activo ? 'bg-emerald-100 text-emerald-700' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
