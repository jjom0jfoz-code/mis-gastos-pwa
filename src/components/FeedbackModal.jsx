import React, { useState } from "react";
import { X, Send, MessageSquarePlus, Star } from "lucide-react";

const WHATSAPP_PHONE = "5219993656686";

const FEEDBACK_TYPES = [
  "Sugerencia / Mejora",
  "Error o fallo",
  "Duda de uso",
  "Comentario general",
];

export default function FeedbackModal({ isOpen, onClose, userName = "" }) {
  const [rating, setRating] = useState(5);
  const [feedbackType, setFeedbackType] = useState(FEEDBACK_TYPES[0]);
  const [comment, setComment] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanComment = comment.trim();

    if (!cleanComment) {
      setErrorMsg("Escribe un comentario o sugerencia antes de enviar.");
      return;
    }

    setErrorMsg("");

    const cleanUser = (userName || "").trim() || "Invitado";
    const message = [
      "Hola, estuve probando la app *Mis Gastos (v2.0 Beta)*",
      `• Usuario: ${cleanUser}`,
      `• Calificación: ${rating}/5`,
      `• Tipo: ${feedbackType}`,
      `• Comentario: ${cleanComment}`,
    ].join("\n");

    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setComment("");
    setRating(5);
    setFeedbackType(FEEDBACK_TYPES[0]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-slate-900 p-5 text-slate-100 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
              <MessageSquarePlus className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="feedback-modal-title"
                className="text-base font-semibold text-white"
              >
                Opinar sobre Mis Gastos
              </h2>
              <p className="text-xs text-slate-400">
                Tu comentario se enviará por WhatsApp
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Calificación general
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= rating;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`${value} de 5 estrellas`}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                      active
                        ? "border-amber-400/60 bg-amber-400/15 text-amber-400"
                        : "border-slate-700 bg-slate-800/70 text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    <Star
                      className="h-5 w-5"
                      fill={active ? "currentColor" : "none"}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-semibold text-amber-300">
                {rating} / 5
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="feedback-type"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Tipo de comentario
            </label>
            <select
              id="feedback-type"
              value={feedbackType}
              onChange={(e) => setFeedbackType(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white outline-none transition focus:border-amber-400"
            >
              {FEEDBACK_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="feedback-comment"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Tu sugerencia o detalle
            </label>
            <textarea
              id="feedback-comment"
              rows={4}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="Cuéntame qué te gustaría mejorar o si notaste algo raro..."
              className="w-full resize-none rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none transition focus:border-amber-400"
            />
            {errorMsg && (
              <p className="mt-1.5 text-xs text-rose-400">{errorMsg}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              <Send className="h-3.5 w-3.5" />
              Enviar por WhatsApp
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}