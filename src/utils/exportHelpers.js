import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToExcel({ transacciones, categorias, compromisos, mesSeleccionado }) {
  const catMap = Object.fromEntries(categorias.map((c) => [c.id, c.nombre]));

  const rowsMovimientos = transacciones.map((t) => ({
    Fecha: t.fecha,
    Tipo: t.tipo.toUpperCase(),
    Categoría: catMap[t.categoriaId] || 'General',
    Concepto: t.nota || 'Sin descripción',
    'Método de Pago': t.metodoPago || 'Transferencia',
    Monto: Number(t.monto)
  }));

  const rowsCompromisos = compromisos.map((c) => ({
    Concepto: c.nombre,
    Tipo: c.tipo.toUpperCase(),
    Frecuencia: c.frecuencia,
    'Día de Corte': c.diaCorte ? `Día ${c.diaCorte}` : 'N/A',
    'Fecha de Pago': c.etiquetaPago || 'Variable',
    'Deuda Total': Number(c.saldoTotal || 0),
    'Cuota / Mínimo': Number(c.pagoMinimo || c.montoFijo || 0),
    'Tasa Anual (%)': Number(c.tasaInteres || 0)
  }));

  const wb = XLSX.utils.book_new();
  const wsMov = XLSX.utils.json_to_sheet(rowsMovimientos);
  const wsComp = XLSX.utils.json_to_sheet(rowsCompromisos);

  XLSX.utils.book_append_sheet(wb, wsMov, 'Movimientos');
  XLSX.utils.book_append_sheet(wb, wsComp, 'Deudas_y_Pagos');

  XLSX.writeFile(wb, `Mis_Gastos_${mesSeleccionado}.xlsx`);
}

export function exportToPDF({ transacciones, categorias, mesSeleccionado, resumen }) {
  const doc = new jsPDF();
  const catMap = Object.fromEntries(categorias.map((c) => [c.id, c.nombre]));

  doc.setFontSize(16);
  doc.text(`Reporte Financiero Mensual (${mesSeleccionado})`, 14, 18);

  doc.setFontSize(10);
  doc.text(
    `Ingresos: $${resumen.ingresos.toFixed(2)}  |  Gastos: $${resumen.egresos.toFixed(2)}  |  Balance: $${resumen.balance.toFixed(2)}`,
    14,
    26
  );

  const tableRows = transacciones.map((t) => [
    t.fecha,
    t.tipo === 'ingreso' ? 'Ingreso' : 'Gasto',
    catMap[t.categoriaId] || 'General',
    t.nota || '-',
    `$${Number(t.monto).toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['Fecha', 'Tipo', 'Categoría', 'Concepto', 'Monto']],
    body: tableRows,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [15, 23, 42] }
  });

  doc.save(`Reporte_Mis_Gastos_${mesSeleccionado}.pdf`);
}
