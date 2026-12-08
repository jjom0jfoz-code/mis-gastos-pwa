import React, { useState } from 'react';
import { db } from '../db/database';
import {
  CreditCard,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus
} from 'lucide-react';

export default function CalendarioPagos({ compromisos, categorias, transacciones = [], onGoAdd }) {
  const [filtro, setFiltro] = useState('todos');
  const [pagadoId, setPagadoId] = useState(null);
  const [capturandoComp, setCapturandoComp] = useState(null);
  const [montoPago, setMontoPago] = useState('');
  const [fechaPago, setFechaPago] = useState(() => new Date().toISOString().split('T')[0]);

  const hoy = new Date();
  const hoyMediodia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 12, 0, 0);
  const anioActual = hoy.getFullYear();
  const mesActual = hoy.getMonth();
  const diaHoy = hoy.getDate();
  const msPorDia = 1000 * 60 * 60 * 24;

  const evaluarEstadoCompromiso = (comp) => {
    const pagosComp = transacciones.filter(
      (t) => t.tipo === 'egreso' && Number(t.compromisoId) === Number(comp.id)
    );

    let inicioCiclo;
    let ultimoCorte = null;

    if (comp.frecuencia === 'semanal') {
      inicioCiclo = new Date(hoyMediodia.getTime() - 6 * msPorDia);
    } else if (comp.frecuencia === 'quincenal') {
      inicioCiclo =
        diaHoy <= 15
          ? new Date(anioActual, mesActual, 1, 0, 0, 0)
          : new Date(anioActual, mesActual, 16, 0, 0, 0);
    } else if (comp.diaCorte) {
      const dCorte = Number(comp.diaCorte);
      ultimoCorte =
        diaHoy >= dCorte
          ? new Date(anioActual, mesActual, dCorte, 0, 0, 0)
          : new Date(anioActual, mesActual - 1, dCorte, 0, 0, 0);
      inicioCiclo = ultimoCorte;
    } else {
      inicioCiclo = new Date(anioActual, mesActual, 1, 0, 0, 0);
    }

    const pagosEnCiclo = pagosComp.filter((t) => {
      if (!t.fecha) return false;
      const fechaTx = new Date(`${t.fecha}T12:00:00`);
      return fechaTx >= inicioCiclo;
    });

    if (pagosEnCiclo.length > 0) {
      const totalPagado = pagosEnCiclo.reduce((acc, p) => acc + Number(p.monto || 0), 0);
      const ultimaFecha = pagosEnCiclo[pagosEnCiclo.length - 1].fecha;
      return {
        color: 'verde',
        etiqueta: `Pagado ($${totalPagado.toFixed(2)} el ${ultimaFecha})`,
        cardStyle: 'bg-emerald-50/90 border-emerald-400',
        badgeStyle: 'bg-emerald-600 text-white'
      };
    }

    const diasPago = Array.isArray(comp.diasPago) ? comp.diasPago.map(Number) : [];
    let esRojo = false;
    let textoRojo = '';

    if (diasPago.length > 0) {
      for (const dPago of diasPago) {
        let fechaLimite;
        if (ultimoCorte && comp.diaCorte) {
          fechaLimite =
            dPago >= Number(comp.diaCorte)
              ? new Date(ultimoCorte.getFullYear(), ultimoCorte.getMonth(), dPago, 12, 0, 0)
              : new Date(ultimoCorte.getFullYear(), ultimoCorte.getMonth() + 1, dPago, 12, 0, 0);
        } else {
          fechaLimite = new Date(anioActual, mesActual, dPago, 12, 0, 0);
          if (fechaLimite < hoyMediodia && Math.round((hoyMediodia - fechaLimite) / msPorDia) > 5) {
            fechaLimite = new Date(anioActual, mesActual + 1, dPago, 12, 0, 0);
          }
        }

        const diffDias = Math.round((fechaLimite - hoyMediodia) / msPorDia);

        if (diffDias <= 2 && diffDias >= -15) {
          esRojo = true;
          if (diffDias === 0) textoRojo = '¡Vence HOY!';
          else if (diffDias > 0) textoRojo = `¡Vence en ${diffDias} ${diffDias === 1 ? 'día' : 'días'}!`;
          else textoRojo = `Vencido hace ${Math.abs(diffDias)} ${Math.abs(diffDias) === 1 ? 'día' : 'días'}`;
          break;
        }
      }
    }

    if (esRojo) {
      return {
        color: 'rojo',
        etiqueta: textoRojo,
        cardStyle: 'bg-rose-50/90 border-rose-400',
        badgeStyle: 'bg-rose-600 text-white'
      };
    }

    if (ultimoCorte && hoyMediodia >= ultimoCorte) {
      return {
        color: 'naranja',
        etiqueta: `Corte aplicado (día ${comp.diaCorte}) • Pendiente`,
        cardStyle: 'bg-amber-50/90 border-amber-400',
        badgeStyle: 'bg-amber-500 text-white'
      };
    }

    return {
      color: 'normal',
      etiqueta: 'Al corriente',
      cardStyle: 'bg-white border-slate-200',
      badgeStyle: 'bg-slate-100 text-slate-600'
    };
  };

  const abrirRegistroPago = (comp) => {
    setCapturandoComp(comp.id);
    const montoSugerido = comp.pagoMinimo || comp.montoFijo || '';
    setMontoPago(montoSugerido ? String(montoSugerido) : '');
    setFechaPago(new Date().toISOString().split('T')[0]);
  };

  const confirmarPago = async (e, comp) => {
    e.preventDefault();
    const montoAPagar = parseFloat(montoPago);
    if (isNaN(montoAPagar) || montoAPagar <= 0) return;

    const catMap = {
      tarjeta: 'Tarjetas de Crédito',
      prestamo: 'Préstamos y Créditos',
      servicio: 'Servicios',
      hogar: 'Hogar'
    };
    const cat =
      categorias.find((c) => c.nombre.toLowerCase().includes((catMap[comp.tipo] || '').toLowerCase())) ||
      categorias[0];

    await db.transacciones.add({
      tipo: 'egreso',
      monto: montoAPagar,
      categoriaId: cat ? cat.id : 1,
      compromisoId: comp.id,
      fecha: fechaPago,
      metodoPago: 'Transferencia',
      nota: `Pago: ${comp.nombre}`
    });

    setCapturandoComp(null);
    setPagadoId(comp.id);
    setTimeout(() => setPagadoId(null), 2000);
  };

  const filtrados = compromisos.filter((c) => {
    if (filtro === 'todos') return true;
    if (filtro === 'servicio') return c.tipo === 'servicio' || c.tipo === 'hogar';
    return c.tipo === filtro;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-slate-900">Calendario de Pagos</h2>
        <button
          onClick={onGoAdd}
          className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" /> Agregar pago
        </button>
      </div>

      {/* Filtros deslizables */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'todos', label: `Todos (${compromisos.length})` },
          { id: 'tarjeta', label: 'Tarjetas' },
          { id: 'prestamo', label: 'Préstamos' },
          { id: 'servicio', label: 'Servicios y Hogar' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFiltro(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
              filtro === tab.id
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leyenda del Semáforo */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 flex flex-wrap items-center gap-2 text-[11px]">
        <span className="font-bold text-slate-700 mr-1">Semáforo:</span>
        <span className="flex items-center gap-1 text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full font-semibold">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          Corte aplicado
        </span>
        <span className="flex items-center gap-1 text-rose-800 bg-rose-100 px-2.5 py-0.5 rounded-full font-semibold">
          <span className="w-2 h-2 rounded-full bg-rose-600"></span>
          ≤ 2 días de vencer
        </span>
        <span className="flex items-center gap-1 text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
          Pagado
        </span>
      </div>

      {filtrados.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-3">
          <CreditCard className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No tienes pagos programados aún</p>
          <p className="text-xs text-slate-500">
            Agrega tus tarjetas de crédito, préstamos, luz o internet para activar el semáforo de vencimientos.
          </p>
          <button
            onClick={onGoAdd}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            Configurar mis pagos en "Plan Deudas"
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtrados.map((comp) => {
            const estado = evaluarEstadoCompromiso(comp);
            const montoMostrar = comp.pagoMinimo || comp.montoFijo;

            return (
              <div
                key={comp.id}
                className={`rounded-2xl p-4 border-2 shadow-sm flex flex-col justify-between gap-3 transition ${estado.cardStyle}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-slate-600" />
                      <span className="font-extrabold text-sm text-slate-900">{comp.nombre}</span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-slate-700">
                      {comp.diaCorte && (
                        <span className="bg-white/90 border border-slate-200 px-2 py-0.5 rounded-lg">
                          Corte: <strong>Día {comp.diaCorte}</strong>
                        </span>
                      )}
                      <span className="bg-white/90 border border-slate-200 px-2 py-0.5 rounded-lg flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        Pago: <strong>{comp.etiquetaPago}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-base font-extrabold text-slate-900 block">
                      {montoMostrar ? `$${Number(montoMostrar).toFixed(2)}` : 'Variable'}
                    </span>
                    {Number(comp.saldoTotal) > 0 && (
                      <span className="text-[11px] text-slate-500">
                        Deuda: ${Number(comp.saldoTotal).toLocaleString('es-MX')}
                      </span>
                    )}
                  </div>
                </div>

                {estado.color !== 'normal' && (
                  <div
                    className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 ${estado.badgeStyle}`}
                  >
                    {estado.color === 'verde' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                    {estado.color === 'rojo' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                    {estado.color === 'naranja' && <Clock className="w-3.5 h-3.5 shrink-0" />}
                    <span>{estado.etiqueta}</span>
                  </div>
                )}

                {capturandoComp === comp.id ? (
                  <form
                    onSubmit={(e) => confirmarPago(e, comp)}
                    className="bg-white p-3 rounded-xl border border-slate-300 space-y-2.5 text-xs"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Monto pagado ($)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={montoPago}
                          onChange={(e) => setMontoPago(e.target.value)}
                          placeholder="0.00"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Fecha de pago
                        </label>
                        <input
                          type="date"
                          required
                          value={fechaPago}
                          onChange={(e) => setFechaPago(e.target.value)}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCapturandoComp(null)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 font-semibold"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                      >
                        Confirmar Pago
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => abrirRegistroPago(comp)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                      pagadoId === comp.id || estado.color === 'verde'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    {pagadoId === comp.id
                      ? '¡Pago guardado!'
                      : estado.color === 'verde'
                      ? 'Registrar otro abono'
                      : 'Registrar Pago'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
