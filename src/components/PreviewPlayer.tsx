import React, { useEffect, useRef } from "react";
import { X, Play, Volume2, Film, Music, Download } from "lucide-react";

interface PreviewPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  mediaUrl: string;
  type: "video" | "audio";
  coverUrl: string;
  authorName?: string;
  authorUsername?: string;
  onDownload?: () => void;
}

export default function PreviewPlayer({
  isOpen,
  onClose,
  title,
  mediaUrl,
  type,
  coverUrl,
  authorName,
  authorUsername,
  onDownload,
}: PreviewPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    // Escape key listener to close modal
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="preview-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        id="preview-player-modal"
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl p-6 overflow-hidden relative flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            {type === "video" ? (
              <Film className="w-5 h-5 text-indigo-600" />
            ) : (
              <Music className="w-5 h-5 text-indigo-600" />
            )}
            <h3 className="font-extrabold text-slate-900 text-sm truncate max-w-[280px]">
              {type === "video" ? "Video Preview" : "Audio Preview"}
            </h3>
          </div>
          <button
            id="close-preview-btn"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-55 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media stage layout */}
        <div className="relative aspect-[9/16] max-h-[50vh] sm:max-h-[55vh] flex items-center justify-center bg-black rounded-xl overflow-hidden shadow-inner w-full mx-auto">
          {type === "video" ? (
            <video
              ref={videoRef}
              src={mediaUrl}
              className="w-full h-full object-contain"
              controls
              autoPlay
              playsInline
              id="preview-tag-video"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-6 gap-4 text-center w-full h-full relative">
              {/* Blur cover background */}
              <img
                src={coverUrl}
                alt="blurred cover bg"
                className="absolute inset-0 w-full h-full object-cover opacity-25 blur-xl scale-125"
              />
              <div className="relative w-32 h-32 rounded-full overflow-hidden border border-slate-800 shadow-xl shadow-indigo-500/10 animate-pulse">
                <img
                  src={coverUrl}
                  alt={title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="relative z-10 max-w-sm px-4">
                <p className="text-sm font-bold text-white tracking-tight line-clamp-1">
                  {title || "Original Audio Track"}
                </p>
                {authorName && (
                  <p className="text-xs text-slate-350 mt-1">
                    {authorName} (@{authorUsername})
                  </p>
                )}
              </div>
              <div className="relative z-10 w-full max-w-xs mt-2 bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <audio
                  ref={audioRef}
                  src={mediaUrl}
                  className="w-full"
                  controls
                  autoPlay
                  id="preview-tag-audio"
                />
              </div>
            </div>
          )}
        </div>

        {/* Video metadata overview */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex flex-col gap-1.5 text-xs">
          <p className="text-slate-700 font-bold line-clamp-2 leading-relaxed">
            {title || "No description provided."}
          </p>
          {authorName && (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-slate-900 font-bold">{authorName}</span>
              <span className="text-slate-500 font-semibold">@{authorUsername}</span>
            </div>
          )}
        </div>

        {/* Action Direct trigger */}
        {onDownload && (
          <button
            id="preview-save-btn"
            onClick={() => {
              onDownload();
              onClose();
            }}
            className="w-full bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-xs cursor-pointer transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Download Watermark-free File
          </button>
        )}
      </div>
    </div>
  );
}
