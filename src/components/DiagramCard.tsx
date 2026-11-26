import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { LabDiagram } from '../types/lab';

interface DiagramCardProps {
  diagram: LabDiagram;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

export function DiagramCard({ diagram }: DiagramCardProps) {
  const [zoomed, setZoomed] = useState(false);
  const [zoom, setZoom] = useState(1);

  const resolvedImagePath = diagram.imagePath.startsWith('http')
    ? diagram.imagePath
    : `${import.meta.env.BASE_URL}${diagram.imagePath.replace(/^\/+/, '')}`;

  const openModal = () => {
    setZoom(1);
    setZoomed(true);
  };

  const closeModal = () => {
    setZoomed(false);
    setZoom(1);
  };

  const zoomIn = () => setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));

  useEffect(() => {
    if (!zoomed) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === '+' || e.key === '=') zoomIn();
      if (e.key === '-') zoomOut();
      if (e.key === '0') setZoom(1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [zoomed]);

  return (
    <div className="rounded-md border border-[#263241] bg-[#161e2d] p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-white">{diagram.title}</h3>
          <p className="mt-1 text-xs text-[#a9b4c2]">{diagram.caption}</p>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-1.5 rounded border border-[#2d3b4d] bg-[#0f1419] px-2.5 py-1 text-xs text-[#d5dbdb] hover:border-[#539fe5] hover:text-white"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Ampliar</span>
        </button>
      </div>

      <div className="mt-4 overflow-hidden rounded border border-[#263241] bg-white p-2">
        <img
          src={resolvedImagePath}
          alt={diagram.title}
          onClick={openModal}
          className="mx-auto max-h-[460px] w-full cursor-zoom-in object-contain"
        />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#a9b4c2]">
            Flujo paso a paso
          </h4>
          <span className="text-[11px] text-[#7f8c9b]">Fuente Draw.io: {diagram.drawioPath}</span>
        </div>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[#d5dbdb]">
          {diagram.flowSteps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      </div>

      {zoomed &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={diagram.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-[2px] sm:p-6"
            onClick={closeModal}
          >
            <div
              className="animate-modal flex h-[90vh] w-[95vw] max-w-[1500px] flex-col overflow-hidden rounded-lg border border-[#3a4a5e] bg-[#0f1b2a] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263241] px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">{diagram.title}</div>
                  <div className="hidden truncate text-xs text-[#a9b4c2] sm:block">
                    Usa + / - para zoom, 0 para restablecer o Esc para cerrar
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={zoomOut}
                    disabled={zoom <= MIN_ZOOM}
                    aria-label="Alejar"
                    className="rounded border border-[#2d3b4d] bg-[#161e2d] p-1.5 text-[#d5dbdb] hover:border-[#539fe5] disabled:opacity-40"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    className="min-w-[54px] rounded border border-[#2d3b4d] bg-[#161e2d] px-2 py-1 text-xs font-medium text-[#d5dbdb] hover:border-[#539fe5]"
                  >
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={zoomIn}
                    disabled={zoom >= MAX_ZOOM}
                    aria-label="Acercar"
                    className="rounded border border-[#2d3b4d] bg-[#161e2d] p-1.5 text-[#d5dbdb] hover:border-[#539fe5] disabled:opacity-40"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Cerrar"
                    className="ml-2 rounded border border-[#2d3b4d] bg-[#161e2d] p-1.5 text-[#d5dbdb] hover:border-red-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto bg-white p-4">
                <div className="flex min-h-full items-center justify-center">
                  <img
                    src={resolvedImagePath}
                    alt={diagram.title}
                    style={{ width: `${zoom * 100}%`, maxWidth: 'none' }}
                    className="object-contain"
                  />
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
