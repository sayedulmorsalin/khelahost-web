'use client';

import React, { useState } from 'react';
import {
  BadgeCheck,
  Link2,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import { copyToClipboard, shareText } from '@/lib/shareHelper';
import { useAuth } from '@/contexts/AuthContext';

interface ImageViewerModalProps {
  imageUrl: string | null;
  title?: string;
  onClose: () => void;
}

export default function ImageViewerModal({
  imageUrl,
  title = 'Winner Screenshot Proof',
  onClose,
}: ImageViewerModalProps) {
  const { showToast } = useAuth();
  const [scale, setScale] = useState(1);

  if (!imageUrl) return null;

  const isDataUrl = imageUrl.startsWith('data:');

  return (
    <div
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-black/90 p-3 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#1a2336] bg-[#0a0f18]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toolbar */}
        <div className="flex items-center gap-2 border-b border-[#1a2336] bg-[#0a0f18]/95 px-4 py-2.5">
          <BadgeCheck className="h-5 w-5 shrink-0 text-[#dfb76c]" />
          <span className="font-display flex-1 truncate text-[14px] font-bold text-[#f9fafb]">
            {title}
          </span>

          <button
            type="button"
            title="Zoom out"
            onClick={() => setScale((s) => Math.max(0.5, Number((s - 0.5).toFixed(1))))}
            className="rounded-lg p-1.5 text-[#c0cad8] transition hover:bg-[#111726]"
          >
            <ZoomOut className="h-4.5 w-4.5" />
          </button>
          <span className="font-display min-w-[40px] text-center text-[11px] font-bold text-[#dfb76c]">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            title="Zoom in"
            onClick={() => setScale((s) => Math.min(4, Number((s + 0.5).toFixed(1))))}
            className="rounded-lg p-1.5 text-[#c0cad8] transition hover:bg-[#111726]"
          >
            <ZoomIn className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            title="Reset zoom"
            onClick={() => setScale(1)}
            className="rounded-lg p-1.5 text-[#c0cad8] transition hover:bg-[#111726]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {!isDataUrl && (
            <>
              <button
                type="button"
                title="Copy Link"
                onClick={async () => {
                  await copyToClipboard(imageUrl);
                  showToast('Screenshot URL copied to clipboard', 'info');
                }}
                className="rounded-lg p-1.5 text-[#c0cad8] transition hover:bg-[#111726]"
              >
                <Link2 className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                title="Share"
                onClick={() =>
                  shareText({
                    text: `Winner Proof Screenshot: ${imageUrl}`,
                    title: 'KhelaHost Winner Proof',
                    onCopied: () =>
                      showToast('Screenshot link copied to clipboard to share!', 'info'),
                  })
                }
                className="rounded-lg p-1.5 text-[#c0cad8] transition hover:bg-[#111726]"
              >
                <Share2 className="h-4.5 w-4.5" />
              </button>
            </>
          )}

          <button
            type="button"
            title="Close"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#f9fafb] transition hover:bg-[#111726]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Zoomable image canvas */}
        <div className="flex flex-1 items-center justify-center overflow-auto bg-black p-4">
          <img
            src={imageUrl}
            alt={title}
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
            }}
            className="max-h-[75vh] w-auto rounded-lg object-contain transition-transform duration-150"
          />
        </div>
      </div>
    </div>
  );
}
