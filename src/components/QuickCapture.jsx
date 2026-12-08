import React, { useState } from 'react';
import { db } from '../db/database';
import { CheckCircle2, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

export default function QuickCapture({ categorias, compromisos, onSaved }) {
  const [tipo, setTipo] = useState('egreso');
  const [monto, setMonto] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [compromisoId, setCompromisoId] = useState('');
  const [fecha, setFecha] = useState(() => new Date().toISOString().split('T')[0]);
  const [metodoPago, setMetodoPago] = useState('Transferencia');
  const [nota, setNota] = useState('');
  const [guardado, setGuardado] = useState(false);

  const categoriasFiltradas = categorias.filter((c) => c.tipo === tipo);
  const catActiva = categoriaId || (categoriasFiltradas[0] ? String(categoriasFiltradas[0].id) : '');

  const sumarMontoRapido = (extra) => {
    const actual = parseFloat(monto) || 0;
    setMonto(String(actual + extra));
  };

  const handleCompromisoChange = (e) => {
    const id = e.target.value;
    setCompromisoId(id);
    if (id) {
      const comp = compromisos.find((c) => String(c.id) === id);
      if (comp) {
        const sugerido = comp.pagoMinimo || comp.montoFijo;
        if (sugerido) setMonto(String(sugerido));
        setNota(`Pago: ${comp.nombre}`);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valor = parseFloat(monto);
    if (!valor || valor <= 0) return;

    await db.transacciones.add({
      tipo,
      monto: valor,
      categoriaId: Number(catActiva) || null,
      compromisoId: compromisoId ? Number(compromisoId) : null,
      fecha,
      metodoPago,
      nota: nota.trim()
    });

    setMonto('');
    setNota('');
    setCompromisoId('');
    setGuardado(true);
    setTimeout(() => {
      setGuardado(false);
      if (onSaved) onSaved();
    }, 900);
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-5 max-w-lg mx-auto space-y-4">
      <div className="text-center">
        <h2 className="text-lg font-extrabold text-slate-900">Captura Rápida</h2>
        <p className="text-xs text-slate-500">Registra dinero que entra o sale de tu bolsillo hoy</p>
      </div>

      {/* Selector Ingreso / Egreso */}
      <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => {
            setTipo('egreso');
            setCategoriaId('');
          }}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition ${
            tipo === 'egreso'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowDownCircle className="w-4 h-4" />
          Gasto
        </button>
        <button
          type="button"
          onClick={() => {
            setTipo('ingreso');
            setCategoriaId('');
            setCompromisoId('');
          }}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition ${
            tipo === 'ingreso'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowUpCircle className="w-4 h-4" />
          Ingreso
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Monto grande móvil + chips rápidos */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Monto (MXN)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl font-extrabold text-slate-400">
              $
            </span>
            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              required
              placeholder="0.00"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 text-3xl font-extrabold rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 bg-slate-50"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {[50, 100, 200, 500, 1000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => sumarMontoRapido(v)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                +${v}
              </button>
            ))}
          </div>
        </div>

        {/* Categorías en formato chips táctiles */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Categoría</label>
          <div className="flex flex-wrap gap-1.5">
            {categoriasFiltradas.map((c) => {
              const sel = String(c.id) === String(catActiva);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoriaId(String(c.id))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
                    sel
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  {c.nombre}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compromiso opcional */}
        {tipo === 'egreso' && compromisos.length > 0 && (
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              ¿Es abono a una tarjeta, préstamo o servicio? (Opcional)
            </label>
            <select
              value={compromisoId}
              onChange={handleCompromisoChange}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="">-- Gasto diario (sin tarjeta/préstamo asociado) --</option>
              {compromisos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.pagoMinimo || c.montoFijo ? `($${c.pagoMinimo || c.montoFijo})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Método</label>
            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
            >
              <option value="Transferencia">Transferencia</option>
              <option value="Efectivo">Efectivo</option>
              <option value="Tarjeta Débito">Tarjeta Débito</option>
              <option value="Tarjeta Crédito">Tarjeta Crédito</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Concepto / Nota</label>
          <input
            type="text"
            placeholder="Ej. Súper, gasolina, quincena..."
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <button
          type="submit"
          className={`w-full py-3.5 rounded-2xl text-white font-bold text-base transition shadow-md ${
            tipo === 'ingreso'
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-slate-900 hover:bg-slate-800'
          }`}
        >
          {tipo === 'ingreso' ? 'Guardar Ingreso' : 'Guardar Gasto'}
        </button>

        {guardado && (
          <div className="flex items-center justify-center gap-2 text-emerald-800 bg-emerald-100 py-2.5 rounded-xl text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" />
            ¡Movimiento guardado correctamente!
          </div>
        )}
      </form>
    </div>
  );
}
