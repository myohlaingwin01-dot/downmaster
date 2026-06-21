import React from "react";
import { DownloadHistoryItem } from "../types";
import {
  Trash2,
  Play,
  Download,
  Calendar,
  Film,
  Music,
  User,
  ExternalLink,
  Sparkles,
} from "lucide-react";

interface HistoryListProps {
  items: DownloadHistoryItem[];
  onPlay: (url: string, type: "video" | "audio", cover: string, title: string) => void;
  onDownloadAgain: (url: string, suffix: string, ext: string, contentType: string, defaultName?: string) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

export default function HistoryList({
  items,
  onPlay,
  onDownloadAgain,
  onDeleteItem,
  onClearAll,
}: HistoryListProps) {
  if (items.length === 0) {
    return (
      <div id="history-empty-container" className="text-center py-12 px-5 bg-white border border-slate-200/80 rounded-3xl max-w-xl mx-auto space-y-4 shadow-xs">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto border border-slate-100">
          <Sparkles className="w-7 h-7 text-indigo-600 fill-indigo-100" />
        </div>
        <div className="space-y-1">
          <h3 className="font-extrabold text-slate-900 font-sans">No saved downloads yet</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
            Your offline history is empty. Once you download videos, their information will appear here for fast re-access completely offline.
          </p>
        </div>
      </div>
    );
  }

  // Format date readable
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Recently";
    }
  };

  return (
    <div id="history-manager" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-6 max-w-5xl mx-auto">
      {/* Control panel header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 font-sans">
            Offline Saved Library ({items.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Quickly play, view, or re-download your saved content.</p>
        </div>
        <button
          id="clear-all-history"
          onClick={onClearAll}
          className="text-xs text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1.5 transition cursor-pointer font-bold"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear All History
        </button>
      </div>

      {/* Grid of history cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            id={`history-item-${item.id}`}
            className="group p-4 bg-slate-50/50 rounded-2xl border border-slate-200 hover:border-slate-350 hover:bg-slate-50 transition-all duration-300 flex gap-4 relative"
          >
            {/* Cover image area with hover previews */}
            <div className="relative aspect-[9/16] w-20 sm:w-24 shrink-0 rounded-xl overflow-hidden bg-slate-900 shadow-xs">
              <img
                src={item.cover}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <button
                id={`history-play-overlay-${item.id}`}
                onClick={() => onPlay(item.videoUrl, "video", item.cover, item.title)}
                className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition duration-200 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-white text-white" />
              </button>
            </div>

            {/* Core facts */}
            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div className="space-y-1">
                {/* Title and author */}
                <h4 className="text-xs font-bold text-slate-800 line-clamp-1 leading-relaxed">
                  {item.title || "Untitled Video"}
                </h4>
                <div className="flex items-center gap-1 text-[11px] text-slate-600 truncate">
                  <User className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{item.authorName || `@${item.authorUsername}`}</span>
                </div>
                {/* Timestamp */}
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <Calendar className="w-3 h-3 shrink-0" />
                  <span>Saved: {formatDate(item.downloadedAt)}</span>
                </div>
              </div>

              {/* Formats and triggers */}
              <div className="flex items-center gap-1.5 flex-wrap mt-2 pt-2 border-t border-slate-100">
                {/* Re-download Video */}
                <button
                  id={`history-dl-video-${item.id}`}
                  onClick={() =>
                    onDownloadAgain(
                      item.hdVideoUrl || item.videoUrl,
                      "SavedVideo",
                      "mp4",
                      "video/mp4",
                      `TikTok_${item.authorUsername}_${item.id}`
                    )
                  }
                  className="px-2.5 py-1.5 bg-white border border-slate-200 text-slate-700 hover:text-slate-900 rounded-lg text-[10px] flex items-center gap-1 font-bold transition cursor-pointer shadow-xxs"
                  title="Download MP4 Again"
                >
                  <Film className="w-3 h-3 text-indigo-600" />
                  MP4
                </button>

                {/* Re-download Audio */}
                <button
                  id={`history-dl-audio-${item.id}`}
                  onClick={() =>
                    onDownloadAgain(
                      item.audioUrl,
                      "SavedAudio",
                      "mp3",
                      "audio/mpeg",
                      `TikTokAudio_${item.authorUsername}_${item.id}`
                    )
                  }
                  className="px-2.5 py-1.5 bg-white border border-slate-200 text-slate-700 hover:text-slate-900 rounded-lg text-[10px] flex items-center gap-1 font-bold transition cursor-pointer shadow-xxs"
                  title="Download MP3 Again"
                >
                  <Music className="w-3 h-3 text-indigo-600" />
                  Audio
                </button>

                {/* Audio preview */}
                <button
                  id={`history-play-audio-${item.id}`}
                  onClick={() => onPlay(item.audioUrl, "audio", item.cover, item.title)}
                  className="p-1 px-1.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 rounded-lg text-[10px] flex items-center justify-center font-bold transition cursor-pointer"
                  title="Preview Audio track"
                >
                  <Play className="w-3 h-3 mr-0.5" /> Sound
                </button>
              </div>
            </div>

            {/* Absolute delete button */}
            <button
              id={`history-delete-${item.id}`}
              onClick={() => onDeleteItem(item.id)}
              className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition opacity-0 group-hover:opacity-100 cursor-pointer"
              title="Remove from history"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
