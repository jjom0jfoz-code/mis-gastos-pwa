import React, { useEffect, useState } from 'react';
import { Smartphone, X, Share } from 'lucide-react';

export default function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [esIOS, setEsIOS] = useState(false);
  const [oculto, setOculto] = useState(false);
  const [yaInstalada, setYaInstalada] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setYaInstalada(true);
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setEsIOS(iosDevice);

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (yaInstalada || oculto || (!deferredPrompt && !esIOS)) return null;

  const instalarAndroid = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setYaInstalada(true);
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl p-3.5 shadow-md flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-xs">
        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5 text-white" />
        </div>
        <div>
          <strong className="block text-sm">Instala Mis Gastos en tu celular</strong>
          {deferredPrompt ? (
            <span className="text-emerald-100">Úsala como app nativa y sin internet.</span>
          ) : (
            <span className="text-emerald-100 flex items-center gap-1 flex-wrap">
              En Safari toca <Share className="w-3.5 h-3.5 inline" /> y luego "Agregar a inicio".
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {deferredPrompt && (
          <button
            onClick={instalarAndroid}
            className="px-3 py-1.5 rounded-xl bg-white text-emerald-800 text-xs font-bold shadow-sm hover:bg-emerald-50"
          >
            Instalar
          </button>
        )}
        <button
          onClick={() => setOculto(true)}
          className="p-1.5 rounded-lg hover:bg-white/15 text-emerald-100"
          title="Ocultar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
