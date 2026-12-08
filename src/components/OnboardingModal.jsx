import React, { useState } from 'react';
import { db, cargarDatosEjemplo, iniciarEnBlanco } from '../db/database';
import { Sparkles, ShieldCheck, Upload, ArrowRight, Wallet } from 'lucide-react';

export default function OnboardingModal({ onComplete }) {
  const [nombre, setNombre] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleModoDemo = async () => {
    setCargando(true);
    await cargarDatosEjemplo(nombre || 'Invitado');
    setCargando(false);
    if (onComplete) onComplete();
  };

  const handleModoBlanco = async () => {
    setCargando(true);
    await iniciarEnBlanco(nombre || 'Usuario');
    setCargando(false);
    if (onComplete) onComplete();
  };

  const handleRestaurarJSON = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCargando(true);
    try {
      const text = await file.text();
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
      await db.perfil.put({
        key: 'usuario',
        nombre: nombre.trim() || 'Mi Perfil',
        modo: 'personal',
        onboardingCompleto: true
      });
      if (onComplete) onComplete();
    } catch {
      alert('El archivo seleccionado no es un respaldo JSON válido.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 my-auto">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center shadow-lg">
            <Wallet className="w-7 h-7 text-emerald-400" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
            Versión Beta v2.0
          </span>
          <h2 className="text-xl font-extrabold text-slate-900">
            Bienvenido a Mis Gastos
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Organiza tus ingresos, recibe alertas antes de cada fecha de pago y diseña tu plan para salir de deudas.
          </p>
        </div>

        {/* Garantía de privacidad */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-slate-600">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-800 block">100% Privado en tu dispositivo</strong>
            Tus cantidades nunca se suben a internet ni se comparten con nadie. Todo se guarda localmente en tu celular o PC.
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            ¿Cómo te llamas? (Opcional)
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Carlos, María, Familia..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="space-y-2.5">
          <button
            disabled={cargando}
            onClick={handleModoDemo}
            className="w-full p-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-left flex items-center justify-between transition shadow-sm"
          >
            <div>
              <div className="text-sm font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Probar con datos de ejemplo
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Ideal si la estás probando por primera vez para ver gráficas y alertas.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-emerald-400 shrink-0" />
          </button>

          <button
            disabled={cargando}
            onClick={handleModoBlanco}
            className="w-full p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 text-left flex items-center justify-between transition"
          >
            <div>
              <div className="text-sm font-bold">Empezar desde cero</div>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                Limpio y listo para capturar tus propios ingresos y tarjetas.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-emerald-600 shrink-0" />
          </button>

          <label className="w-full py-2.5 px-3 rounded-xl border border-dashed border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition">
            <Upload className="w-4 h-4" />
            Ya tengo un respaldo (.json) y quiero restaurarlo
            <input type="file" accept=".json" onChange={handleRestaurarJSON} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
