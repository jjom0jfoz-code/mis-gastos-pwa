import React, { useState } from 'react';
import { X, Star, Send, Copy, Check, MessageSquareHeart } from 'lucide-react';

// Opcional: si deseas que los mensajes de WhatsApp te lleguen directo a un número específico,
// escribe tu número con lada (ej. '529991234567'). Si se deja vacío '', el usuario elige el contacto en WhatsApp.
const WHATSAPP_DESTINO = '529991227606';

export default function FeedbackModal({ abierto, onClose, nombreUsuario }) {
  const [calificacion, setCalificacion] = useState(5);
  const [tipo, setTipo] = useState('Sugerencia / Mejora');
  const [mensaje, setMensaje] = useState('');
  const [copiado, setCopiado] = useState(false);

  if (!abierto) return null;

  const construirTexto = () => {
    return (
      `Hola, estuve probando la app *Mis Gastos (v2.0 Beta)*\n` +
      `👤 Usuario: ${nombreUsuario || 'Anónimo'}\n` +
      `⭐ Calificación: ${calificacion}/5\n` +
      `📌 Tipo: ${tipo}\n` +
      `💬 Comentario: ${mensaje.trim() || 'Sin comentarios adicionales'}`
    );
  };

  const enviarWhatsApp = () => {
    const texto = encodeURIComponent(construirTexto());
    const url = WHATSAPP_DESTINO
      ? `https://wa.me/${WHATSAPP_DESTINO}?text=${texto}`
      : `https://wa.me/?text=${texto}`;
    window.open(url, '_blank');
    setMensaje('');
    onClose();
  };

  const copiarTexto = async () => {
    try {
      await navigator.clipboard.writeText(construirTexto());
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      alert('No se pudo copiar automáticamente.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-emerald-600" />
            Envía tus Sugerencias
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500">
          ¿Qué te gustó, qué se te hizo difícil o qué función te gustaría que agregáramos? Tu opinión nos ayuda a mejorar la app.
        </p>

        {/* Estrellas */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            ¿Qué tal tu experiencia?
          </label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCalificacion(n)}
                className={`p-2 rounded-xl border transition ${
                  n <= calificacion
                    ? 'bg-amber-50 border-amber-300 text-amber-500'
                    : 'bg-slate-50 border-slate-200 text-slate-300'
                }`}
              >
                <Star className={`w-5 h-5 ${n <= calificacion ? 'fill-amber-400' : ''}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Categoría */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tipo de comentario</label>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            {['Sugerencia / Mejora', 'Reportar error', 'Me gustó algo'].map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setTipo(op)}
                className={`py-2 px-2 rounded-xl font-medium border transition ${
                  tipo === op
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {op}
              </button>
            ))}
          </div>
        </div>

        {/* Comentario */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tu mensaje</label>
          <textarea
            rows="3"
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Ej. Me gustaría poder agregar recordatorios de cumpleaños o ver los gastos por semana..."
            className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={copiarTexto}
            className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-50"
          >
            {copiado ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copiado ? 'Copiado' : 'Copiar texto'}
          </button>
          <button
            type="button"
            onClick={enviarWhatsApp}
            className="flex-[1.6] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Send className="w-4 h-4" />
            Enviar por WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
