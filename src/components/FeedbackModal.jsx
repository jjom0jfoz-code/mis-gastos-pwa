import React, { useState } from 'react';
import { X, Star, Send, MessageSquareHeart } from 'lucide-react';

const WHATSAPP_NUMBER = '529993656686';

const FEEDBACK_TYPES = [
  'Sugerencia de mejora',
  'Reporte de error',
  'Opinión general',
  'Idea de nueva función',
];

export default function FeedbackModal({ abierto, onClose, nombreUsuario = '' }) {
  const [rating, setRating] = useState(5);
  const [feedbackType, setFeedbackType] = useState(FEEDBACK_TYPES[0]);
  const [comment, setComment] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!abierto) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanComment = comment.trim();

    if (!cleanComment) {
      setErrorMsg('Escribe un breve comentario antes de enviar.');
      return;
    }

    const cleanUser = (nombreUsuario || '').trim() || 'Invitado';

    const mensaje = [
      '*Feedback - Mis Gastos v2.0 Beta*',
      '',
      `• Usuario: ${cleanUser}`,
      `• Calificación: ${rating}/5 estrellas`,
      `• Tipo: ${feedbackType}`,
      `• Comentario: ${cleanComment}`,
    ].join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    setComment('');
    setErrorMsg('');
    setRating(5);
    setFeedbackType(FEEDBACK_TYPES[0]);
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 text-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold">Tu opinión importa</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Calificación */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              ¿Qué te parece la app hasta ahora?
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 transition hover:scale-110"
                  aria-label={`${star} estrellas`}
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-600'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs text-slate-400 font-medium">
                {rating}/5
              </span>
            </div>
          </div>

          {/* Tipo de comentario */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Categoría
            </label>
            <select
              value={feedbackType}
              onChange={(e) => setFeedbackType(e.target.value)}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
            >
              {FEEDBACK_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Comentario */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Cuéntame tu sugerencia o detalle
            </label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Ej. Me gustaría poder agregar otra categoría o noté un detalle en..."
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 resize-none"
            />
            {errorMsg && (
              <p className="mt-1.5 text-xs text-rose-400 font-medium">
                {errorMsg}
              </p>
            )}
          </div>

          {/* Botones */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition"
            >
              <Send className="w-3.5 h-3.5" />
              Enviar por WhatsApp
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}