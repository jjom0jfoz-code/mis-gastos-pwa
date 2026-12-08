import React from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { exportToExcel, exportToPDF } from '../utils/exportHelpers';

export default function ExportButtons({ transacciones, categorias, compromisos, mesSeleccionado }) {
  const ingresos = transacciones
    .filter((t) => t.tipo === 'ingreso')
    .reduce((acc, t) => acc + Number(t.monto), 0);

  const egresos = transacciones
    .filter((t) => t.tipo === 'egreso')
    .reduce((acc, t) => acc + Number(t.monto), 0);

  const resumen = { ingresos, egresos, balance: ingresos - egresos };

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() =>
          exportToExcel({ transacciones, categorias, compromisos, mesSeleccionado })
        }
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition"
        title="Descargar Excel"
      >
        <FileSpreadsheet className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Excel</span>
      </button>

      <button
        onClick={() =>
          exportToPDF({ transacciones, categorias, mesSeleccionado, resumen })
        }
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition"
        title="Descargar PDF"
      >
        <FileText className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">PDF</span>
      </button>
    </div>
  );
}
