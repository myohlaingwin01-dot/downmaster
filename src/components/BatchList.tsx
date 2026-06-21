import React from "react";
import { BatchItem } from "../types";
import {
  Play,
  Check,
  AlertCircle,
  Clock,
  Trash2,
  Download,
  Music,
  Film,
  Loader,
} from "lucide-react";
import { formatBytes } from "./VideoCard";

interface BatchListProps {
  items: BatchItem[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onRemoveItem: (id: string) => void;
  onPreview: (url: string, type: "video" | "audio", cover: string, title: string) => void;
  onDownload: (url: string, suffix: string, ext: string, contentType: string, defaultName?: string) => void;
  isDownloading: { [key: string]: boolean };
  onDownloadSelected: (type: "video" | "audio") => void;
}

export default function BatchList({
  items,
  onToggleSelect,
  onToggleSelectAll,
  onRemoveItem,
  onPreview,
  onDownload,
  isDownloading,
  onDownloadSelected,
}: BatchListProps) {
  const selectedItems = items.filter((item) => item.isSelected && item.status === "success");
  const allSelected = items.length > 0 && items.every((i) => i.isSelected);
  const successItems = items.filter((i) => i.status === "success");

  return (
    <div id="batch-manager" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-6 max-w-5xl mx-auto">
      {/* Batch control headers */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 font-sans">
            Batch Queue ({successItems.length}/{items.length} Extracted)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Select items to batch-download files sequentially.</p>
        </div>

        {/* Global actions */}
        {selectedItems.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="batch-download-mp4-btn"
              onClick={() => onDownloadSelected("video")}
              className="px-3.5 py-2 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition"
            >
              <Film className="w-3.5 h-3.5 text-white/90" />
              Download MP4 ({selectedItems.length})
            </button>
            <button
              id="batch-download-mp3-btn"
              onClick={() => onDownloadSelected("audio")}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition shadow-xxs"
            >
              <Music className="w-3.5 h-3.5 text-slate-500" />
              Download MP3 ({selectedItems.length})
            </button>
          </div>
        )}
      </div>

      {/* Select all bar */}
      <div className="flex items-center justify-between px-2 text-slate-500 text-xs">
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={onToggleSelectAll}
            className="w-4 h-4 rounded border-slate-300 bg-white text-indigo-600 focus:ring-indigo-500 text-xs cursor-pointerAccent"
          />
          <span className="font-bold text-slate-700">Select All Queue Items</span>
        </label>
        <span className="text-[11px] font-bold font-mono text-slate-400">
          Only extracted videos can be downloaded.
        </span>
      </div>

      {/* Grid of parsed lines */}
      <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.id}
            id={`batch-row-${item.id}`}
            className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              item.status === "success"
                ? "bg-slate-50/50 border-slate-200 hover:border-slate-300"
                : item.status === "analyzing"
                ? "bg-indigo-50/30 border-indigo-200/50"
                : item.status === "error"
                ? "bg-rose-50/30 border-rose-200"
                : "bg-slate-50/40 border-slate-200"
            }`}
          >
            {/* Left Col: Checkbox, status icon and original/caption info */}
            <div className="flex items-start gap-3.5 flex-1 min-w-0">
              <input
                type="checkbox"
                checked={item.isSelected}
                onChange={() => onToggleSelect(item.id)}
                disabled={item.status !== "success"}
                className="w-4 h-4 rounded border-slate-300 bg-white text-indigo-600 focus:ring-indigo-500 cursor-pointer text-xs mt-1 disabled:opacity-40"
              />

              {/* Status Visuals */}
              <div className="shrink-0 mt-0.5">
                {item.status === "analyzing" && (
                  <Loader className="w-5 h-5 text-indigo-600 animate-spin" />
                )}
                {item.status === "success" && (
                  <div className="w-5 h-5 rounded-full bg-emerald-100/60 flex items-center justify-center border border-emerald-400/35">
                    <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
                  </div>
                )}
                {item.status === "error" && (
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                )}
                {item.status === "idle" && (
                  <Clock className="w-5 h-5 text-slate-400" />
                )}
              </div>

              {/* Text label / Metadata */}
              <div className="min-w-0 flex-1">
                {item.status === "success" && item.videoData ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-slate-800">
                        @{item.videoData.author.unique_id}
                      </span>
                      <span className="text-[10px] text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                        Watermark-free {item.videoData.hdplay ? "HD 1080p" : "720p"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 font-medium line-clamp-1 leading-relaxed">
                      {item.videoData.title || "No description / Title"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-medium text-slate-500 truncate tracking-tight">
                      {item.url}
                    </p>
                    {item.status === "analyzing" && (
                      <p className="text-[10px] text-indigo-600 font-bold font-sans animate-pulse">Resolving metadata and HD sizes...</p>
                    )}
                    {item.status === "error" && (
                      <p className="text-[10px] text-rose-600 font-sans font-medium line-clamp-1">
                        {item.error || "Analysis failed."}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right actions: view or quick individual direct download links */}
            <div className="flex items-center justify-end gap-2.5">
              {item.status === "success" && item.videoData && (
                <>
                  {/* Play video preview */}
                  <button
                    id={`batch-preview-btn-${item.id}`}
                    onClick={() =>
                      onPreview(
                        item.videoData!.play,
                        "video",
                        item.videoData!.cover,
                        item.videoData!.title
                      )
                    }
                    className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200 transition cursor-pointer"
                    title="Preview Video"
                  >
                    <Play className="w-4 h-4 fill-slate-400 group-hover:fill-slate-900" />
                  </button>

                  {/* Quick video saver */}
                  <button
                    id={`batch-dl-video-${item.id}`}
                    disabled={isDownloading[`${item.id}-mp4`]}
                    onClick={() =>
                      onDownload(
                        item.videoData!.hdplay || item.videoData!.play,
                        "Batch",
                        "mp4",
                        "video/mp4",
                        `TikTok_${item.videoData!.author.unique_id}_${item.id}`
                      )
                    }
                    className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-150 transition cursor-pointer disabled:opacity-40"
                    title="Download MP4"
                  >
                    <Film className="w-4 h-4" />
                  </button>

                  {/* Quick audio saver */}
                  <button
                    id={`batch-dl-audio-${item.id}`}
                    disabled={isDownloading[`${item.id}-mp3`]}
                    onClick={() =>
                      onDownload(
                        item.videoData!.music,
                        "Batch",
                        "mp3",
                        "audio/mpeg",
                        `TikTokAudio_${item.videoData!.author.unique_id}_${item.id}`
                      )
                    }
                    className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-150 transition cursor-pointer disabled:opacity-40"
                    title="Download Sound"
                  >
                    <Music className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Trash removal */}
              <button
                id={`batch-remove-${item.id}`}
                onClick={() => onRemoveItem(item.id)}
                className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                title="Remove Link"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
