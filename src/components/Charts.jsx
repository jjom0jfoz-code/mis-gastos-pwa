import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Charts({ transacciones, categorias }) {
  const categoriasEgreso = categorias.filter((c) => c.tipo === 'egreso');

  const desglose = categoriasEgreso
    .map((cat) => ({
      ...cat,
      total: transacciones
        .filter((t) => t.tipo === 'egreso' && t.categoriaId === cat.id)
        .reduce((acc, t) => acc + Number(t.monto), 0)
    }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const totalIngresos = transacciones
    .filter((t) => t.tipo === 'ingreso')
    .reduce((acc, t) => acc + Number(t.monto), 0);

  const totalEgresos = transacciones
    .filter((t) => t.tipo === 'egreso')
    .reduce((acc, t) => acc + Number(t.monto), 0);

  const doughnutData = {
    labels: desglose.map((c) => c.nombre),
    datasets: [
      {
        data: desglose.map((c) => c.total),
        backgroundColor: desglose.map((c) => c.color),
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  };

  const barData = {
    labels: ['Mes Actual'],
    datasets: [
      {
        label: 'Ingresos',
        data: [totalIngresos],
        backgroundColor: '#10b981',
        borderRadius: 10
      },
      {
        label: 'Gastos',
        data: [totalEgresos],
        backgroundColor: '#ef4444',
        borderRadius: 10
      }
    ]
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-900 mb-3">Distribución de Gastos</h3>
          {totalEgresos === 0 ? (
            <p className="text-xs text-slate-500 py-10 text-center">
              Sin gastos registrados en este mes.
            </p>
          ) : (
            <div className="max-w-[240px] mx-auto">
              <Doughnut
                data={doughnutData}
                options={{
                  cutout: '62%',
                  plugins: { legend: { display: false } }
                }}
              />
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-900 mb-3">Ingresos vs. Gastos</h3>
          <Bar
            data={barData}
            options={{
              responsive: true,
              plugins: { legend: { position: 'bottom' } }
            }}
          />
        </div>
      </div>

      {/* Top categorías en porcentaje */}
      {desglose.length > 0 && (
        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm space-y-2.5">
          <h3 className="text-sm font-extrabold text-slate-900">¿En qué se fue tu dinero?</h3>
          {desglose.map((cat) => {
            const pct = Math.round((cat.total / totalEgresos) * 100);
            return (
              <div key={cat.id} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-700">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.nombre}
                </span>
                <span className="font-bold text-slate-900">
                  ${cat.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
                  <span className="text-slate-400 font-normal">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
