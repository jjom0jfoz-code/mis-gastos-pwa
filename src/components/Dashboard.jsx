import React, { useState } from 'react';
import { db } from '../db/database';
import {
  Trash2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Pencil,
  Check,
  CalendarClock,
  ChevronRight
} from 'lucide-react';
import InstallBanner from './InstallBanner';

export default function Dashboard({
  transacciones,
  categorias,
  compromisos,
  mesSeleccionado,
  onNavigate
}) {
  const [editandoCat, setEditandoCat] = useState(null);
  const [nuevoPresupuesto, setNuevoPresupuesto] = useState('');

  const ingresos = transacciones
    .filter((t) => t.tipo === 'ingreso')
    .reduce((acc, t) => acc + Number(t.monto), 0);

  const egresos = transacciones
    .filter((t) => t.tipo === 'egreso')
    .reduce((acc, t) => acc + Number(t.monto), 0);

  const balance = ingresos - egresos;
  const pctAhorro = ingresos > 0 ? Math.round(((ingresos - egresos) / ingresos) * 100) : 0;

  const catMap = Object.fromEntries(categorias.map((c) => [c.id, c]));
  const categoriasEgreso = categorias.filter((c) => c.tipo === 'egreso');

  // Contar deuda total rápida
  const deudaTotal = compromisos
    .filter((c) => c.tipo === 'tarjeta' || c.tipo === 'prestamo')
    .reduce((acc, c) => acc + Number(c.saldoTotal || 0), 0);

  // Detectar compromisos con fecha de pago en los próximos 3 días
  const diaHoy = new Date().getDate();
  const proximosPagos = compromisos.filter((c) => {
    const dias = Array.isArray(c.diasPago) ? c.diasPago.map(Number) : [];
    return dias.some((d) => {
      const diff = d - diaHoy;
      return diff >= 0 && diff <= 3;
    });
  });

  const eliminarMovimiento = async (id) => {
    if (window.confirm('¿Eliminar este movimiento?')) {
      await db.transacciones.delete(id);
    }
  };

  const guardarPresupuesto = async (id) => {
    const val = parseFloat(nuevoPresupuesto);
    if (!isNaN(val) && val >= 0) {
      await db.categorias.update(id, { presupuestoMensual: val });
    }
    setEditandoCat(null);
  };

  return (
    <div className="space-y-4">
      {/* Banner de instalación móvil (solo se muestra si no está instalada como PWA) */}
      <InstallBanner />

      {/* Tarjeta Hero estilo Fintech */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-5 shadow-lg space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Balance Disponible ({mesSeleccionado})</p>
            <p
              className={`text-3xl font-extrabold tracking-tight mt-1 ${
                balance >= 0 ? 'text-white' : 'text-rose-400'
              }`}
            >
              ${balance.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </div>
          {ingresos > 0 && (
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                pctAhorro >= 0
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-rose-500/20 text-rose-300'
              }`}
            >
              {pctAhorro >= 0 ? `Ahorro ${pctAhorro}%` : `Déficit ${Math.abs(pctAhorro)}%`}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
              <ArrowUpRight className="w-4 h-4" />
              Ingresos
            </div>
            <p className="text-lg font-bold text-white mt-1">
              ${ingresos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
            <div className="flex items-center gap-1.5 text-rose-400 text-xs font-semibold">
              <ArrowDownRight className="w-4 h-4" />
              Gastos
            </div>
            <p className="text-lg font-bold text-white mt-1">
              ${egresos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {deudaTotal > 0 && (
          <button
            onClick={() => onNavigate('rescate')}
            className="w-full bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs transition"
          >
            <span className="text-slate-300">
              Deuda total en plan de salida:{' '}
              <strong className="text-amber-300">
                ${deudaTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </strong>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        )}
      </div>

      {/* Aviso rápido de pagos próximos */}
      {proximosPagos.length > 0 && (
        <button
          onClick={() => onNavigate('compromisos')}
          className="w-full bg-rose-50 border border-rose-200 rounded-2xl p-3.5 flex items-center justify-between text-left hover:bg-rose-100/70 transition"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-rose-900">
                Tienes {proximosPagos.length}{' '}
                {proximosPagos.length === 1 ? 'pago próximo' : 'pagos próximos'} (en 3 días o menos)
              </p>
              <p className="text-[11px] text-rose-700">
                {proximosPagos.map((p) => p.nombre).join(' • ')}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-rose-500 shrink-0" />
        </button>
      )}

      {/* Presupuestos editables */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Presupuestos del Mes</h3>
          <span className="text-[11px] text-slate-400">Toca el lápiz para ajustar límites</span>
        </div>

        <div className="space-y-3">
          {categoriasEgreso.map((cat) => {
            const gastado = transacciones
              .filter((t) => t.tipo === 'egreso' && t.categoriaId === cat.id)
              .reduce((acc, t) => acc + Number(t.monto), 0);
            const limite = Number(cat.presupuestoMensual || 0);
            const pct = limite > 0 ? Math.min(100, Math.round((gastado / limite) * 100)) : 0;
            const excedido = limite > 0 && gastado > limite;
            const alerta = limite > 0 && pct >= 80;

            return (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.nombre}
                    {alerta && (
                      <AlertTriangle
                        className={`w-3.5 h-3.5 ${excedido ? 'text-rose-600' : 'text-amber-500'}`}
                      />
                    )}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {editandoCat === cat.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={nuevoPresupuesto}
                          onChange={(e) => setNuevoPresupuesto(e.target.value)}
                          className="w-20 px-1.5 py-0.5 text-xs border border-slate-300 rounded-md"
                          autoFocus
                        />
                        <button
                          onClick={() => guardarPresupuesto(cat.id)}
                          className="p-1 bg-emerald-600 text-white rounded-md"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-slate-600">
                          <strong>${gastado.toLocaleString('es-MX', { maximumFractionDigits: 0 })}</strong> / $
                          {limite.toLocaleString('es-MX')} ({pct}%)
                        </span>
                        <button
                          onClick={() => {
                            setEditandoCat(cat.id);
                            setNuevoPresupuesto(String(limite));
                          }}
                          className="text-slate-400 hover:text-slate-700 p-0.5"
                          title="Editar límite mensual"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      excedido ? 'bg-rose-600' : alerta ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Últimos Movimientos */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-800">
            Movimientos del Mes ({transacciones.length})
          </h3>
          <button
            onClick={() => onNavigate('captura')}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            + Agregar
          </button>
        </div>

        {transacciones.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <p className="text-xs text-slate-500">
              Aún no hay movimientos registrados en {mesSeleccionado}.
            </p>
            <button
              onClick={() => onNavigate('captura')}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Registrar mi primer movimiento
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {transacciones
              .slice()
              .reverse()
              .map((t) => {
                const cat = catMap[t.categoriaId];
                return (
                  <div key={t.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-xs"
                        style={{ backgroundColor: cat?.color || '#64748b' }}
                      >
                        {t.tipo === 'ingreso' ? '+' : '-'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {t.nota || cat?.nombre || 'Movimiento'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {t.fecha} • {cat?.nombre} • {t.metodoPago}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-sm font-bold ${
                          t.tipo === 'ingreso' ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {t.tipo === 'ingreso' ? '+' : '-'}$
                        {Number(t.monto).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </span>
                      <button
                        onClick={() => eliminarMovimiento(t.id)}
                        className="text-slate-300 hover:text-rose-600 p-1 transition"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
