import Dexie from 'dexie';

export const db = new Dexie('MisGastosAppV2DB');

db.version(1).stores({
  transacciones: '++id, tipo, categoriaId, compromisoId, fecha, monto',
  categorias: '++id, nombre, tipo, presupuestoMensual',
  compromisos: '++id, nombre, tipo, frecuencia, diaCorte, montoFijo, saldoTotal, cuotasRestantes, tasaInteres, prioridad, activo',
  ingresosFijos: '++id, nombre, quincena, monto',
  perfil: 'key'
});

const CATEGORIAS_BASE = [
  { nombre: 'Tarjetas de Crédito', tipo: 'egreso', color: '#ef4444', presupuestoMensual: 4000 },
  { nombre: 'Préstamos y Créditos', tipo: 'egreso', color: '#f97316', presupuestoMensual: 3000 },
  { nombre: 'Servicios (Luz, Agua, Internet)', tipo: 'egreso', color: '#3b82f6', presupuestoMensual: 1800 },
  { nombre: 'Hogar y Renta', tipo: 'egreso', color: '#10b981', presupuestoMensual: 5000 },
  { nombre: 'Despensa y Súper', tipo: 'egreso', color: '#14b8a6', presupuestoMensual: 4500 },
  { nombre: 'Transporte y Gasolina', tipo: 'egreso', color: '#f59e0b', presupuestoMensual: 2000 },
  { nombre: 'Salud y Farmacia', tipo: 'egreso', color: '#ec4899', presupuestoMensual: 1200 },
  { nombre: 'Entretenimiento y Salidas', tipo: 'egreso', color: '#8b5cf6', presupuestoMensual: 1500 },
  { nombre: 'Nómina / Ingresos', tipo: 'ingreso', color: '#059669', presupuestoMensual: 0 },
  { nombre: 'Ingresos Extra / Bonos', tipo: 'ingreso', color: '#0284c7', presupuestoMensual: 0 }
];

db.on('populate', async () => {
  await db.categorias.bulkAdd(CATEGORIAS_BASE);
  await db.ingresosFijos.bulkAdd([
    { nombre: 'Quincena 1 (Días 1-15)', quincena: 1, monto: 0 },
    { nombre: 'Quincena 2 (Días 16-31)', quincena: 2, monto: 0 }
  ]);
});

// Carga datos ficticios para que familiares y amigos prueben todas las funciones de inmediato
export async function cargarDatosEjemplo(nombreUsuario = 'Invitado') {
  await db.transacciones.clear();
  await db.compromisos.clear();
  await db.ingresosFijos.clear();

  const cats = await db.categorias.toArray();
  if (cats.length === 0) {
    await db.categorias.bulkAdd(CATEGORIAS_BASE);
  }
  const todasCats = await db.categorias.toArray();
  const getCatId = (nombreParcial) =>
    todasCats.find((c) => c.nombre.toLowerCase().includes(nombreParcial.toLowerCase()))?.id || 1;

  await db.ingresosFijos.bulkAdd([
    { nombre: 'Nómina 1ª Quincena', quincena: 1, monto: 8500 },
    { nombre: 'Nómina 2ª Quincena', quincena: 2, monto: 8500 }
  ]);

  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const diaHoy = hoy.getDate();

  const compIds = await db.compromisos.bulkAdd(
    [
      {
        nombre: 'TARJETA CLÁSICA (EJEMPLO)',
        tipo: 'tarjeta',
        prioridad: 3,
        frecuencia: 'mensual',
        diaCorte: Math.max(1, Math.min(28, diaHoy - 3)),
        diasPago: [Math.max(1, Math.min(28, diaHoy + 2))],
        etiquetaPago: `Día ${Math.max(1, Math.min(28, diaHoy + 2))} de cada mes`,
        montoFijo: null,
        pagoMinimo: 480,
        saldoTotal: 6200,
        comisionMensual: 0,
        cuotasRestantes: 0,
        tasaInteres: 62.5,
        activo: true
      },
      {
        nombre: 'TARJETA DIGITAL (EJEMPLO)',
        tipo: 'tarjeta',
        prioridad: 3,
        frecuencia: 'mensual',
        diaCorte: Math.max(1, Math.min(28, diaHoy - 5)),
        diasPago: [Math.max(1, Math.min(28, diaHoy + 10))],
        etiquetaPago: `Día ${Math.max(1, Math.min(28, diaHoy + 10))} de cada mes`,
        montoFijo: null,
        pagoMinimo: 390,
        saldoTotal: 3800,
        comisionMensual: 0,
        cuotasRestantes: 0,
        tasaInteres: 84.0,
        activo: true
      },
      {
        nombre: 'PRÉSTAMO PERSONAL (EJEMPLO)',
        tipo: 'prestamo',
        prioridad: 2,
        frecuencia: 'quincenal',
        diaCorte: null,
        diasPago: [15, 30],
        etiquetaPago: '15 y 30 del mes',
        montoFijo: 650,
        pagoMinimo: 650,
        saldoTotal: 3900,
        comisionMensual: 0,
        cuotasRestantes: 6,
        tasaInteres: 55.0,
        activo: true
      },
      {
        nombre: 'INTERNET CASA (EJEMPLO)',
        tipo: 'servicio',
        prioridad: 1,
        frecuencia: 'mensual',
        diaCorte: 1,
        diasPago: [10],
        etiquetaPago: '10 de cada mes',
        montoFijo: 499,
        pagoMinimo: 499,
        saldoTotal: 0,
        comisionMensual: 0,
        cuotasRestantes: 0,
        tasaInteres: 0,
        activo: true
      },
      {
        nombre: 'LUZ CFE (EJEMPLO)',
        tipo: 'servicio',
        prioridad: 1,
        frecuencia: 'bimestral',
        diaCorte: null,
        diasPago: [],
        etiquetaPago: 'Cada bimestre',
        montoFijo: 1200,
        pagoMinimo: 1200,
        saldoTotal: 0,
        comisionMensual: 0,
        cuotasRestantes: 0,
        tasaInteres: 0,
        activo: true
      }
    ],
    { allKeys: true }
  );

  await db.transacciones.bulkAdd([
    {
      tipo: 'ingreso',
      monto: 8500,
      categoriaId: getCatId('nómina'),
      compromisoId: null,
      fecha: `${anio}-${mes}-01`,
      metodoPago: 'Transferencia',
      nota: 'Depósito 1ª Quincena (Ejemplo)'
    },
    {
      tipo: 'egreso',
      monto: 1450,
      categoriaId: getCatId('despensa'),
      compromisoId: null,
      fecha: `${anio}-${mes}-03`,
      metodoPago: 'Tarjeta Débito',
      nota: 'Súper de la semana (Ejemplo)'
    },
    {
      tipo: 'egreso',
      monto: 499,
      categoriaId: getCatId('servicios'),
      compromisoId: compIds[3],
      fecha: `${anio}-${mes}-04`,
      metodoPago: 'Transferencia',
      nota: 'Pago: INTERNET CASA (EJEMPLO)'
    },
    {
      tipo: 'egreso',
      monto: 550,
      categoriaId: getCatId('transporte'),
      compromisoId: null,
      fecha: `${anio}-${mes}-05`,
      metodoPago: 'Efectivo',
      nota: 'Gasolina (Ejemplo)'
    }
  ]);

  await db.perfil.put({
    key: 'usuario',
    nombre: nombreUsuario.trim() || 'Invitado',
    modo: 'demo',
    onboardingCompleto: true
  });
}

// Inicia la app completamente limpia para uso personal real
export async function iniciarEnBlanco(nombreUsuario = 'Usuario') {
  await db.transacciones.clear();
  await db.compromisos.clear();
  await db.ingresosFijos.clear();

  const cats = await db.categorias.toArray();
  if (cats.length === 0) {
    await db.categorias.bulkAdd(CATEGORIAS_BASE);
  }

  await db.ingresosFijos.bulkAdd([
    { nombre: 'Ingreso 1ª Quincena (Días 1-15)', quincena: 1, monto: 0 },
    { nombre: 'Ingreso 2ª Quincena (Días 16-31)', quincena: 2, monto: 0 }
  ]);

  await db.perfil.put({
    key: 'usuario',
    nombre: nombreUsuario.trim() || 'Usuario',
    modo: 'personal',
    onboardingCompleto: true
  });
}
