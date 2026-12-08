import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, cargarDatosEjemplo, iniciarEnBlanco } from '../db/database';
import {
  Snowflake,
  Flame,
  TrendingDown,
  Wallet,
  Plus,
  Trash2,
  Check,
  Download,
  Upload,
  Calculator,
  Calendar,
  Gift,
  RotateCcw,
  Sparkles
} from 'lucide-react';

export default function PlanLiberacion({ compromisos }) {
  const [estrategia, setEstrategia] = useState('avalancha');
  const [abonoExtra, setAbonoExtra] = useState(0);
  const [bonoAguinaldo, setBonoAguinaldo] = useState(0);
  const [guardadoId, setGuardadoId] = useState(null);
  const [mostrarNuevo, setMostrarNuevo] = useState(false);
  const [detalleCalculo, setDetalleCalculo] = useState(null);

  const [nuevoComp, setNuevoComp] = useState({
    nombre: '',
    tipo: 'tarjeta',
    frecuencia: 'mensual',
    diaCorte: '',
    diaPago: 15,
    pagoMinimo: '',
    saldoTotal: '',
    tasaInteres: ''
  });

  const ingresosFijos = useLiveQuery(() => db.ingresosFijos.toArray(), []) || [];

  const actualizarIngreso = async (id, valor) => {
    const num = parseFloat(valor);
    await db.ingresosFijos.update(id, { monto: isNaN(num) ? 0 : num });
    setGuardadoId(`ing-${id}`);
    setTimeout(() => setGuardadoId(null), 1000);
  };

  const agregarIngresoExtra = async () => {
    await db.ingresosFijos.add({
      nombre: 'Ingreso Adicional / Quincenal',
      quincena: 1,
      monto: 0
    });
  };

  const eliminarIngreso = async (id, nombre) => {
    if (window.confirm(`¿Eliminar la fuente "${nombre}"?`)) {
      await db.ingresosFijos.delete(id);
    }
  };

  const actualizarCompromiso = async (id, cambios) => {
    await db.compromisos.update(id, cambios);
    setGuardadoId(`comp-${id}`);
    setTimeout(() => setGuardadoId(null), 1000);
  };

  const obtenerInfoCorte = (diaCorte) => {
    const dia = Number(diaCorte);
    if (!dia || dia < 1 || dia > 31) {
      return { diasPeriodo: 30, textoEstado: 'Sin día de corte', yaCorto: false };
    }

    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = hoy.getMonth();
    const diaHoy = hoy.getDate();

    let ultimoCorte, corteAnterior, proximoCorte;
    if (diaHoy >= dia) {
      ultimoCorte = new Date(anio, mes, dia);
      corteAnterior = new Date(anio, mes - 1, dia);
      proximoCorte = new Date(anio, mes + 1, dia);
    } else {
      ultimoCorte = new Date(anio, mes - 1, dia);
      corteAnterior = new Date(anio, mes - 2, dia);
      proximoCorte = new Date(anio, mes, dia);
    }

    const msPorDia = 1000 * 60 * 60 * 24;
    const diasPeriodo = Math.max(28, Math.round((ultimoCorte - corteAnterior) / msPorDia));
    const diasRestantes = Math.max(
      0,
      Math.round((proximoCorte - new Date(anio, mes, diaHoy)) / msPorDia)
    );

    const textoEstado =
      diaHoy === dia
        ? '¡Corta hoy!'
        : diaHoy > dia
        ? `Cortó día ${dia} (${diasPeriodo}d)`
        : `Corta en ${diasRestantes}d`;

    return {
      diasPeriodo,
      textoEstado,
      yaCorto: diaHoy >= dia
    };
  };

  const calcularMinimoTarjeta = (comp) => {
    const saldo = Number(comp.saldoTotal || 0);
    if (saldo <= 0) return null;

    const infoCorte = obtenerInfoCorte(comp.diaCorte);
    const tasaAnual = Number(comp.tasaInteres || 0) / 100;
    const tasaDiaria = tasaAnual / 360;
    const comisionMes = Number(comp.comisionMensual || 0);

    const interesPeriodo = saldo * tasaDiaria * infoCorte.diasPeriodo;
    const ivaTotal = (interesPeriodo + comisionMes) * 0.16;
    const capitalMinimo = saldo * 0.015;

    const sumaFormula = capitalMinimo + interesPeriodo + comisionMes + ivaTotal;
    const pagoMinimoFinal = Number(Math.min(saldo, Math.max(200, sumaFormula)).toFixed(2));

    return {
      pagoMinimoFinal,
      capitalMinimo: Number(capitalMinimo.toFixed(2)),
      interesPeriodo: Number(interesPeriodo.toFixed(2)),
      comisionMes: Number(comisionMes.toFixed(2)),
      ivaTotal: Number(ivaTotal.toFixed(2)),
      diasPeriodo: infoCorte.diasPeriodo
    };
  };

  const aplicarCalculoIndividual = async (comp) => {
    const res = calcularMinimoTarjeta(comp);
    if (!res) {
      alert(`Primero captura la "Deuda Total ($)" de ${comp.nombre} para calcular su pago mínimo.`);
      return;
    }
    await actualizarCompromiso(comp.id, { pagoMinimo: res.pagoMinimoFinal });
    setDetalleCalculo({ nombre: comp.nombre, ...res });
  };

  const calcularTodosLosMinimos = async () => {
    let actualizados = 0;
    for (const comp of compromisos) {
      if (comp.tipo === 'tarjeta' && Number(comp.saldoTotal || 0) > 0) {
        const res = calcularMinimoTarjeta(comp);
        if (res) {
          await db.compromisos.update(comp.id, { pagoMinimo: res.pagoMinimoFinal });
          actualizados++;
        }
      }
    }
    if (actualizados === 0) {
      alert('Captura primero la "Deuda Total ($)" en al menos una tarjeta de crédito.');
    } else {
      setGuardadoId('todos');
      setTimeout(() => setGuardadoId(null), 1500);
    }
  };

  const handleCuotasChange = async (comp, valorCuotas) => {
    const cuotas = parseInt(valorCuotas, 10) || 0;
    const cuotaUnitaria = Number(comp.pagoMinimo || comp.montoFijo || 0);
    const cambios = { cuotasRestantes: cuotas };
    if (cuotas > 0 && cuotaUnitaria > 0) {
      cambios.saldoTotal = Number((cuotas * cuotaUnitaria).toFixed(2));
    }
    await actualizarCompromiso(comp.id, cambios);
  };

  const handleCrearCompromiso = async (e) => {
    e.preventDefault();
    if (!nuevoComp.nombre.trim()) return;
    const dia = parseInt(nuevoComp.diaPago, 10) || 1;
    const corte = parseInt(nuevoComp.diaCorte, 10) || null;
    await db.compromisos.add({
      nombre: nuevoComp.nombre.trim().toUpperCase(),
      tipo: nuevoComp.tipo,
      prioridad: nuevoComp.tipo === 'servicio' || nuevoComp.tipo === 'hogar' ? 1 : nuevoComp.tipo === 'prestamo' ? 2 : 3,
      frecuencia: nuevoComp.frecuencia,
      diaCorte: corte,
      diasPago: nuevoComp.frecuencia === 'mensual' ? [dia] : nuevoComp.frecuencia === 'quincenal' ? [15, 30] : [],
      etiquetaPago:
        nuevoComp.frecuencia === 'semanal'
          ? 'Semanal'
          : nuevoComp.frecuencia === 'quincenal'
          ? 'Quincenal (15 y 30)'
          : `Día ${dia} de cada mes`,
      montoFijo: parseFloat(nuevoComp.pagoMinimo) || null,
      pagoMinimo: parseFloat(nuevoComp.pagoMinimo) || 0,
      saldoTotal: parseFloat(nuevoComp.saldoTotal) || 0,
      comisionMensual: 0,
      cuotasRestantes: 0,
      tasaInteres: parseFloat(nuevoComp.tasaInteres) || 0,
      activo: true
    });
    setNuevoComp({
      nombre: '',
      tipo: 'tarjeta',
      frecuencia: 'mensual',
      diaCorte: '',
      diaPago: 15,
      pagoMinimo: '',
      saldoTotal: '',
      tasaInteres: ''
    });
    setMostrarNuevo(false);
  };

  const eliminarCompromiso = async (id, nombre) => {
    if (window.confirm(`¿Eliminar "${nombre}" de tu lista?`)) {
      await db.compromisos.delete(id);
    }
  };

  const exportarRespaldoJSON = async () => {
    const data = {
      fechaRespaldo: new Date().toISOString(),
      compromisos: await db.compromisos.toArray(),
      ingresosFijos: await db.ingresosFijos.toArray(),
      categorias: await db.categorias.toArray(),
      transacciones: await db.transacciones.toArray()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Respaldo_Mis_Gastos_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importarRespaldoJSON = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      if (data.categorias?.length) {
        await db.categorias.clear();
        await db.categorias.bulkAdd(data.categorias);
      }
      if (data.compromisos) {
        await db.compromisos.clear();
        await db.compromisos.bulkAdd(data.compromisos);
      }
      if (data.ingresosFijos) {
        await db.ingresosFijos.clear();
        await db.ingresosFijos.bulkAdd(data.ingresosFijos);
      }
      if (data.transacciones) {
        await db.transacciones.clear();
        await db.transacciones.bulkAdd(data.transacciones);
      }
      alert('Respaldo restaurado correctamente.');
    } catch {
      alert('El archivo seleccionado no es un respaldo válido.');
    }
  };

  const ingresoQ1 = ingresosFijos
    .filter((i) => Number(i.quincena) === 1)
    .reduce((acc, i) => acc + Number(i.monto || 0), 0);

  const ingresoQ2 = ingresosFijos
    .filter((i) => Number(i.quincena) === 2)
    .reduce((acc, i) => acc + Number(i.monto || 0), 0);

  const ingresoMensualTotal = ingresoQ1 + ingresoQ2;

  const pagosQ1 = compromisos.filter(
    (c) =>
      c.frecuencia === 'semanal' ||
      (c.diasPago && c.diasPago.some((d) => d >= 1 && d <= 15))
  );

  const pagosQ2 = compromisos.filter(
    (c) =>
      c.frecuencia === 'semanal' ||
      (c.diasPago && c.diasPago.some((d) => d >= 16 && d <= 31))
  );

  const sumarQuincena = (lista) =>
    lista.reduce((acc, c) => {
      const base = Number(c.pagoMinimo || c.montoFijo || 0);
      if (c.frecuencia === 'semanal') return acc + base * 2;
      return acc + base;
    }, 0);

  const egresoQ1 = sumarQuincena(pagosQ1);
  const egresoQ2 = sumarQuincena(pagosQ2);
  const balanceQ1 = ingresoQ1 - egresoQ1;
  const balanceQ2 = ingresoQ2 - egresoQ2;

  const pagoMensualEstimado = (c) => {
    const base = Number(c.pagoMinimo || c.montoFijo || 0);
    if (c.frecuencia === 'semanal') return base * 4;
    if (c.frecuencia === 'quincenal') return base * 2;
    if (c.frecuencia === 'bimestral') return base / 2;
    return base;
  };

  const calcularTiempoLiquidacion = (deuda, saldoInicial, pagoMensual) => {
    const saldo = Number(saldoInicial || 0);
    if (saldo <= 0) return '¡Liquidada con bono!';
    if (pagoMensual <= 0) return 'Sin calcular';
    const tasaMensual =
      deuda.tipo === 'tarjeta' ? Number(deuda.tasaInteres || 0) / 100 / 12 : 0;
    const cargoMensualFijo =
      deuda.tipo === 'tarjeta' ? Number(deuda.comisionMensual || 0) * 1.16 : 0;

    if (tasaMensual === 0 && cargoMensualFijo === 0) {
      const m = Math.ceil(saldo / pagoMensual);
      return `~${m} ${m === 1 ? 'mes' : 'meses'}`;
    }

    if (pagoMensual <= saldo * tasaMensual + cargoMensualFijo) {
      return 'Nunca (solo cubre interés)';
    }

    let restante = saldo;
    let meses = 0;
    while (restante > 0 && meses < 120) {
      restante = restante + restante * tasaMensual + cargoMensualFijo - pagoMensual;
      meses++;
    }
    return meses >= 120 ? '+10 años' : `~${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  };

  const deudas = compromisos.filter((c) => c.tipo === 'tarjeta' || c.tipo === 'prestamo');
  const deudaTotalGlobal = deudas.reduce((acc, d) => acc + Number(d.saldoTotal || 0), 0);
  const exigenciaMensualTotal = compromisos.reduce((acc, c) => acc + pagoMensualEstimado(c), 0);

  const deudasActivas = deudas
    .filter((d) => Number(d.saldoTotal || 0) > 0)
    .sort((a, b) =>
      estrategia === 'nieve'
        ? Number(a.saldoTotal) - Number(b.saldoTotal)
        : Number(b.tasaInteres || 0) - Number(a.tasaInteres || 0)
    );

  const simularAguinaldo = () => {
    let bolsa = Number(bonoAguinaldo || 0);
    const liquidadas = [];
    let parcial = null;
    let flujoLiberadoMensual = 0;
    let interesAhorradoMensual = 0;
    const saldosTrasBono = {};

    for (const d of deudasActivas) {
      const saldo = Number(d.saldoTotal || 0);
      const tasaMensualConIva = ((Number(d.tasaInteres || 0) / 100) / 12) * 1.16;

      if (bolsa >= saldo && bolsa > 0) {
        liquidadas.push(d);
        flujoLiberadoMensual += pagoMensualEstimado(d);
        interesAhorradoMensual += saldo * tasaMensualConIva;
        saldosTrasBono[d.id] = 0;
        bolsa -= saldo;
      } else if (bolsa > 0) {
        parcial = {
          nombre: d.nombre,
          abono: bolsa,
          saldoRestante: saldo - bolsa
        };
        interesAhorradoMensual += bolsa * tasaMensualConIva;
        saldosTrasBono[d.id] = saldo - bolsa;
        bolsa = 0;
      } else {
        saldosTrasBono[d.id] = saldo;
      }
    }

    return {
      liquidadas,
      parcial,
      flujoLiberadoMensual,
      interesAhorradoMensual,
      saldosTrasBono
    };
  };

  const simBono = simularAguinaldo();

  return (
    <div className="space-y-4">
      {/* 1. Ingresos Quincenales */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-emerald-600" />
              1. Ingresos Quincenales
            </h2>
            <p className="text-xs text-slate-500">
              Define cuánto recibes por quincena para medir tu capacidad real.
            </p>
          </div>
          <button
            onClick={agregarIngresoExtra}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Fuente
          </button>
        </div>

        <div className="space-y-2">
          {ingresosFijos.map((ing) => (
            <div
              key={ing.id}
              className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80"
            >
              <div className="flex-1 min-w-[160px]">
                <input
                  type="text"
                  defaultValue={ing.nombre}
                  onBlur={(e) => db.ingresosFijos.update(ing.id, { nombre: e.target.value })}
                  className="text-xs font-bold text-slate-800 bg-transparent border-b border-transparent focus:border-slate-400 focus:outline-none w-full"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={ing.quincena}
                  onChange={(e) =>
                    db.ingresosFijos.update(ing.id, { quincena: Number(e.target.value) })
                  }
                  className="text-xs p-1.5 rounded-xl border border-slate-300 bg-white font-medium"
                >
                  <option value={1}>1ª Quincena</option>
                  <option value={2}>2ª Quincena</option>
                </select>

                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    $
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    defaultValue={ing.monto || ''}
                    placeholder="0.00"
                    onBlur={(e) => actualizarIngreso(ing.id, e.target.value)}
                    className="w-24 pl-6 pr-2 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-extrabold text-emerald-700"
                  />
                </div>

                {guardadoId === `ing-${ing.id}` && <Check className="w-4 h-4 text-emerald-600" />}

                {ingresosFijos.length > 1 && (
                  <button
                    onClick={() => eliminarIngreso(ing.id, ing.nombre)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Diagnóstico Quincenal */}
      <div className="bg-slate-900 text-white rounded-3xl p-4 shadow-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <h3 className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">
            2. Diagnóstico por Quincena
          </h3>
          <span className="text-[11px] text-slate-300">
            Ingresos: <strong>${ingresoMensualTotal.toLocaleString('es-MX')}</strong> • Pagos:{' '}
            <strong>${exigenciaMensualTotal.toLocaleString('es-MX')}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="font-bold text-white">1ª Quincena (1–15)</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  balanceQ1 >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {balanceQ1 >= 0
                  ? `+$${balanceQ1.toLocaleString('es-MX')} libre`
                  : `-$${Math.abs(balanceQ1).toLocaleString('es-MX')} déficit`}
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Entra: ${ingresoQ1.toLocaleString('es-MX')}</span>
              <span>Sale: ${egresoQ1.toLocaleString('es-MX')}</span>
            </div>
          </div>

          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="font-bold text-white">2ª Quincena (16–31)</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  balanceQ2 >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {balanceQ2 >= 0
                  ? `+$${balanceQ2.toLocaleString('es-MX')} libre`
                  : `-$${Math.abs(balanceQ2).toLocaleString('es-MX')} déficit`}
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Entra: ${ingresoQ2.toLocaleString('es-MX')}</span>
              <span>Sale: ${egresoQ2.toLocaleString('es-MX')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Tarjetas, Préstamos y Servicios (Diseño de tarjetas móviles súper cómodo) */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              3. Tus Deudas y Compromisos
            </h3>
            <p className="text-xs text-slate-500">
              Deuda Total:{' '}
              <strong className="text-rose-600">
                ${deudaTotalGlobal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={calcularTodosLosMinimos}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1"
            >
              <Calculator className="w-3.5 h-3.5" />
              {guardadoId === 'todos' ? '¡Listo!' : 'Calc. Mínimos'}
            </button>

            <button
              onClick={() => setMostrarNuevo(!mostrarNuevo)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Nuevo
            </button>
          </div>
        </div>

        {detalleCalculo && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 text-xs text-blue-900 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>{detalleCalculo.nombre}</strong> ({detalleCalculo.diasPeriodo} días): Capital
              1.5% (${detalleCalculo.capitalMinimo}) + Interés (${detalleCalculo.interesPeriodo}) +
              Comisión (${detalleCalculo.comisionMes}) + IVA (${detalleCalculo.ivaTotal}) ={' '}
              <strong className="underline">${detalleCalculo.pagoMinimoFinal}</strong>
            </div>
            <button
              onClick={() => setDetalleCalculo(null)}
              className="text-blue-700 font-bold"
            >
              Cerrar
            </button>
          </div>
        )}

        {mostrarNuevo && (
          <form
            onSubmit={handleCrearCompromiso}
            className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs"
          >
            <input
              type="text"
              required
              placeholder="Nombre (Ej. Tarjeta Nu, Luz, Préstamo)"
              value={nuevoComp.nombre}
              onChange={(e) => setNuevoComp({ ...nuevoComp, nombre: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 bg-white sm:col-span-2"
            />
            <select
              value={nuevoComp.tipo}
              onChange={(e) => setNuevoComp({ ...nuevoComp, tipo: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 bg-white"
            >
              <option value="tarjeta">Tarjeta de Crédito</option>
              <option value="prestamo">Préstamo</option>
              <option value="servicio">Servicio (Luz, Agua, Internet)</option>
              <option value="hogar">Hogar / Renta</option>
            </select>
            <select
              value={nuevoComp.frecuencia}
              onChange={(e) => setNuevoComp({ ...nuevoComp, frecuencia: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 bg-white"
            >
              <option value="mensual">Mensual</option>
              <option value="quincenal">Quincenal</option>
              <option value="semanal">Semanal</option>
            </select>
            <input
              type="number"
              min="1"
              max="31"
              placeholder="Día de corte (opcional)"
              value={nuevoComp.diaCorte}
              onChange={(e) => setNuevoComp({ ...nuevoComp, diaCorte: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 bg-white"
            />
            <input
              type="number"
              min="1"
              max="31"
              placeholder="Día de pago (1-31)"
              value={nuevoComp.diaPago}
              onChange={(e) => setNuevoComp({ ...nuevoComp, diaPago: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 bg-white"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Deuda total actual ($)"
              value={nuevoComp.saldoTotal}
              onChange={(e) => setNuevoComp({ ...nuevoComp, saldoTotal: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 bg-white"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Pago mínimo o cuota ($)"
              value={nuevoComp.pagoMinimo}
              onChange={(e) => setNuevoComp({ ...nuevoComp, pagoMinimo: e.target.value })}
              className="p-2.5 rounded-xl border border-slate-300 bg-white"
            />
            <div className="sm:col-span-2 flex justify-end gap-2 mt-1">
              <button
                type="button"
                onClick={() => setMostrarNuevo(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-600 font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
              >
                Guardar
              </button>
            </div>
          </form>
        )}

        {/* Lista de tarjetas editables optimizada para pulgar en celular */}
        {compromisos.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">
            Toca <strong>"+ Nuevo"</strong> para agregar tu primera tarjeta, préstamo o servicio.
          </p>
        ) : (
          <div className="space-y-2.5">
            {compromisos.map((c) => {
              const infoCorte = obtenerInfoCorte(c.diaCorte);
              return (
                <div
                  key={c.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-sm text-slate-900">{c.nombre}</span>
                        {guardadoId === `comp-${c.id}` && (
                          <Check className="w-4 h-4 text-emerald-600" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] text-slate-500">
                        <span>Pago: {c.etiquetaPago}</span>
                        {c.diaCorte && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                            <Calendar className="w-2.5 h-2.5" />
                            {infoCorte.textoEstado}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => eliminarCompromiso(c.id, c.nombre)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                        Deuda Total ($)
                      </label>
                      <input
                        key={`saldo-${c.id}-${c.saldoTotal}`}
                        type="number"
                        step="0.01"
                        defaultValue={c.saldoTotal || ''}
                        placeholder="0.00"
                        onBlur={(e) =>
                          actualizarCompromiso(c.id, {
                            saldoTotal: parseFloat(e.target.value) || 0
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                        Mínimo / Cuota ($)
                      </label>
                      <div className="flex gap-1">
                        <input
                          key={`min-${c.id}-${c.pagoMinimo}`}
                          type="number"
                          step="0.01"
                          defaultValue={c.pagoMinimo || c.montoFijo || ''}
                          placeholder="0.00"
                          onBlur={(e) =>
                            actualizarCompromiso(c.id, {
                              pagoMinimo: parseFloat(e.target.value) || 0
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-xl border border-slate-300 bg-emerald-50/50 font-bold text-slate-900"
                        />
                        {c.tipo === 'tarjeta' && (
                          <button
                            type="button"
                            onClick={() => aplicarCalculoIndividual(c)}
                            className="px-2 rounded-xl bg-blue-100 text-blue-700 hover:bg-blue-200"
                            title="Calcular mínimo"
                          >
                            <Calculator className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {c.tipo === 'tarjeta' ? (
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Día Corte / Com. ($)
                        </label>
                        <div className="flex gap-1">
                          <input
                            type="number"
                            min="1"
                            max="31"
                            defaultValue={c.diaCorte || ''}
                            placeholder="Día"
                            onBlur={(e) =>
                              actualizarCompromiso(c.id, {
                                diaCorte: parseInt(e.target.value, 10) || null
                              })
                            }
                            className="w-1/2 px-1.5 py-1.5 rounded-xl border border-slate-300 bg-white text-center"
                          />
                          <input
                            type="number"
                            step="1"
                            defaultValue={c.comisionMensual || ''}
                            placeholder="$0"
                            onBlur={(e) =>
                              actualizarCompromiso(c.id, {
                                comisionMensual: parseFloat(e.target.value) || 0
                              })
                            }
                            className="w-1/2 px-1.5 py-1.5 rounded-xl border border-slate-300 bg-white text-center"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Pagos Restantes
                        </label>
                        <input
                          type="number"
                          min="0"
                          defaultValue={c.cuotasRestantes || ''}
                          placeholder="Ej. 12"
                          onBlur={(e) => handleCuotasChange(c, e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                        Tasa Anual (%)
                      </label>
                      <input
                        key={`tasa-${c.id}-${c.tasaInteres}`}
                        type="number"
                        step="0.01"
                        defaultValue={c.tasaInteres || ''}
                        placeholder="0"
                        onBlur={(e) =>
                          actualizarCompromiso(c.id, {
                            tasaInteres: parseFloat(e.target.value) || 0
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Ruta de Ataque + Simulador de Aguinaldo */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <TrendingDown className="w-4 h-4 text-emerald-600" />
            4. Plan de Liquidación y Simulador de Bonos
          </h3>
          <div className="flex gap-1.5 text-xs">
            <button
              onClick={() => setEstrategia('avalancha')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold border ${
                estrategia === 'avalancha'
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5" /> Avalancha
            </button>
            <button
              onClick={() => setEstrategia('nieve')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold border ${
                estrategia === 'nieve'
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" /> Bola de Nieve
            </button>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-amber-950 flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-amber-600" />
              Simular Aguinaldo / Bono Extra (MXN):
            </span>
            <input
              type="number"
              min="0"
              step="500"
              value={bonoAguinaldo || ''}
              placeholder="Ej. 10000"
              onChange={(e) => setBonoAguinaldo(parseFloat(e.target.value) || 0)}
              className="w-28 px-2.5 py-1 rounded-xl border border-amber-300 bg-white font-bold"
            />
          </div>

          {Number(bonoAguinaldo) > 0 && (
            <div className="bg-white rounded-xl p-2.5 border border-amber-200 space-y-1 text-slate-800">
              <div className="flex flex-wrap gap-3 font-bold text-[11px]">
                <span className="text-emerald-700">Liquidadas: {simBono.liquidadas.length}</span>
                <span className="text-blue-700">
                  Flujo liberado: +${simBono.flujoLiberadoMensual.toFixed(0)}/mes
                </span>
                <span className="text-amber-700">
                  Interés ahorrado: ~${simBono.interesAhorradoMensual.toFixed(0)}/mes
                </span>
              </div>
              {simBono.liquidadas.length > 0 && (
                <p className="text-[11px] text-slate-600">
                  <strong>Se borran al 100%:</strong>{' '}
                  {simBono.liquidadas.map((d) => `${d.nombre} ($${d.saldoTotal})`).join(' + ')}
                </p>
              )}
              {simBono.parcial && (
                <p className="text-[11px] text-slate-600">
                  <strong>Abono restante:</strong> ${simBono.parcial.abono.toFixed(2)} a{' '}
                  <strong>{simBono.parcial.nombre}</strong>.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5 text-xs">
          <span className="font-semibold text-emerald-900">Abono extra mensual a deuda #1:</span>
          <input
            type="number"
            min="0"
            step="50"
            value={abonoExtra || ''}
            placeholder="0"
            onChange={(e) => setAbonoExtra(parseFloat(e.target.value) || 0)}
            className="w-24 px-2 py-1 rounded-xl border border-emerald-300 bg-white font-bold"
          />
        </div>

        {deudasActivas.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">
            Agrega deudas arriba para calcular tu ruta de liquidación paso a paso.
          </p>
        ) : (
          <div className="space-y-2">
            {deudasActivas.map((d, idx) => {
              const mensualBase = pagoMensualEstimado(d);
              const saldoPostBono =
                Number(bonoAguinaldo) > 0 ? simBono.saldosTrasBono[d.id] : Number(d.saldoTotal);
              const esPrimeraActiva =
                deudasActivas.findIndex(
                  (item) =>
                    (Number(bonoAguinaldo) > 0
                      ? simBono.saldosTrasBono[item.id]
                      : Number(item.saldoTotal)) > 0
                ) === idx;
              const pagoObjetivo = esPrimeraActiva ? mensualBase + abonoExtra : mensualBase;
              const tiempoTexto = calcularTiempoLiquidacion(d, saldoPostBono, pagoObjetivo);

              return (
                <div
                  key={d.id}
                  className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${
                    saldoPostBono === 0
                      ? 'bg-emerald-100/70 border-emerald-400'
                      : esPrimeraActiva
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full mr-1.5 ${
                        saldoPostBono === 0 || esPrimeraActiva
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <span className="font-bold text-xs sm:text-sm text-slate-800">{d.nombre}</span>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Deuda: <strong>${Number(saldoPostBono).toLocaleString('es-MX')}</strong> •
                      Pago: <strong>${pagoObjetivo.toFixed(0)}/mes</strong> • Tasa:{' '}
                      <strong>{d.tasaInteres}%</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-xs font-extrabold ${
                        saldoPostBono === 0
                          ? 'text-emerald-700'
                          : tiempoTexto.startsWith('Nunca')
                          ? 'text-rose-600'
                          : 'text-slate-900'
                      }`}
                    >
                      {tiempoTexto}
                    </div>
                    <div className="text-[10px] text-emerald-700">
                      Libera +${mensualBase.toFixed(0)}/mes
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Respaldo y Modo de Prueba */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 space-y-3 shadow-sm">
        <div className="text-xs text-slate-600">
          <strong className="text-slate-900 block text-sm">Respaldo y Administración de Datos</strong>
          Guarda una copia de tus finanzas o reinicia la app si estabas usando datos de ejemplo.
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={exportarRespaldoJSON}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800"
          >
            <Download className="w-3.5 h-3.5" /> Exportar JSON
          </button>
          <label className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer hover:bg-slate-800">
            <Upload className="w-3.5 h-3.5" /> Restaurar JSON
            <input type="file" accept=".json" onChange={importarRespaldoJSON} className="hidden" />
          </label>
          <button
            onClick={() => {
              if (window.confirm('¿Cargar datos de ejemplo? Esto reemplazará tus registros actuales.')) {
                cargarDatosEjemplo('Invitado');
              }
            }}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5" /> Cargar Demo
          </button>
          <button
            onClick={() => {
              if (window.confirm('¿Borrar todo y empezar desde cero? Asegúrate de haber exportado tu respaldo JSON antes.')) {
                iniciarEnBlanco('Usuario');
              }
            }}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Empezar en Cero
          </button>
        </div>
      </div>
    </div>
  );
}
