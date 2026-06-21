import React from "react";
import { TikTokVideoData } from "../types";
import {
  Download,
  Play,
  Heart,
  MessageSquare,
  Share2,
  Film,
  Music,
  Image as ImageIcon,
  User,
  Info,
} from "lucide-react";

interface VideoCardProps {
  data: TikTokVideoData;
  onPreview: (url: string, type: "video" | "audio") => void;
  onDownload: (url: string, suffix: string, ext: string, contentType: string) => void;
  isDownloading: { [key: string]: boolean };
}

// Byte formatter helper
export function formatBytes(bytes?: number): string {
  if (!bytes) return "";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return ` (${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]})`;
}

// Duration formatter helper
export function formatDuration(seconds?: number): string {
  if (!seconds) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

// Large count formatter helper
export function formatCount(num?: number): string {
  if (!num) return "0";
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

export default function VideoCard({ data, onPreview, onDownload, isDownloading }: VideoCardProps) {
  // Safe handler to resolve downloader proxy name
  const triggerDownload = (url: string, suffix: string, ext: string, contentType: string) => {
    onDownload(url, suffix, ext, contentType);
  };

  return (
    <div
      id={`video-result-${data.id}`}
      className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs max-w-3xl mx-auto flex flex-col md:flex-row gap-6 hover:border-slate-300 transition-all duration-300"
    >
      {/* Aspect Container */}
      <div className="relative group aspect-[9/16] w-full md:w-56 shrink-0 bg-slate-950 rounded-2xl overflow-hidden shadow-xs flex items-center justify-center">
        <img
          src={data.cover}
          alt={data.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {/* Play overlay overlay */}
        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition duration-200 flex items-center justify-center">
          <button
            id={`play-preview-overlay-${data.id}`}
            onClick={() => onPreview(data.play, "video")}
            className="p-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition shadow-lg shrink-0 cursor-pointer"
          >
            <Play className="w-6 h-6 fill-white text-white" />
          </button>
        </div>
        {/* Timing Label */}
        <span className="absolute bottom-3 right-3 px-2 py-0.5 text-[10px] font-bold bg-slate-950/80 text-white rounded font-mono">
          {formatDuration(data.duration)}
        </span>
      </div>

      {/* Details Container */}
      <div className="flex-1 flex flex-col justify-between space-y-5">
        {/* Block Top: Author & Caption */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 select-none bg-slate-100 flex items-center justify-center">
              {data.author.avatar ? (
                <img
                  src={data.author.avatar}
                  alt={data.author.nickname}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 max-w-[200px] sm:max-w-xs truncate">
                {data.author.nickname || "TikTok Creator"}
              </h4>
              <p className="text-xs text-slate-500">@{data.author.unique_id}</p>
            </div>
          </div>

          <h3 className="text-slate-800 text-sm sm:text-base font-bold leading-relaxed line-clamp-3">
            {data.title || "No title provided"}
          </h3>
        </div>

        {/* Stats segment */}
        <div className="grid grid-cols-4 gap-2 py-3 border-y border-slate-100 bg-slate-50/50 rounded-xl px-2">
          <div className="flex flex-col items-center justify-center text-center">
            <Heart className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="text-[11px] font-bold text-slate-800 mt-1">
              {formatCount(data.digg_count)}
            </span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Likes</span>
          </div>
          <div className="flex flex-col items-center justify-center text-center">
            <MessageSquare className="w-4 h-4 text-indigo-500 shrink-0" />
            <span className="text-[11px] font-bold text-slate-800 mt-1">
              {formatCount(data.comment_count)}
            </span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Replies</span>
          </div>
          <div className="flex flex-col items-center justify-center text-center">
            <Share2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-[11px] font-bold text-slate-800 mt-1">
              {formatCount(data.share_count)}
            </span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Shares</span>
          </div>
          <div className="flex flex-col items-center justify-center text-center">
            <Play className="w-4 h-4 text-slate-500 shrink-0 fill-slate-400" />
            <span className="text-[11px] font-bold text-slate-800 mt-1">
              {formatCount(data.play_count)}
            </span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Views</span>
          </div>
        </div>

        {/* Dynamic Resolution Information */}
        <div className="flex items-center gap-1.5 p-2 bg-indigo-50/80 border border-indigo-100/60 rounded-xl text-[10px] text-indigo-750 font-bold font-mono">
          <Info className="w-3.5 h-3.5 text-indigo-600" />
          <span>Auto resolution: Watermark-free MP4 {data.hdplay ? "HD 1080p" : "720p"} format ready.</span>
        </div>

        {/* Action Direct Download Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* HD Download choice */}
          {data.hdplay && (
            <button
              id={`dl-hd-${data.id}`}
              disabled={isDownloading[`${data.id}-hd`]}
              onClick={() => triggerDownload(data.hdplay!, "HD_NoWatermark", "mp4", "video/mp4")}
              className="px-4 py-3 bg-[#0F172A] hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-xs disabled:opacity-60"
            >
              <Film className="w-4 h-4" />
              {isDownloading[`${data.id}-hd`] ? "Saving..." : `Download Video (HD)${formatBytes(data.hd_size)}`}
            </button>
          )}

          {/* Regular No-watermark Download */}
          <button
            id={`dl-normal-${data.id}`}
            disabled={isDownloading[`${data.id}-normal`]}
            onClick={() => triggerDownload(data.play, "NoWatermark", "mp4", "video/mp4")}
            className="px-4 py-3 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-xl text-xs flex items-center justify-center gap-2 border border-slate-200 cursor-pointer transition disabled:opacity-60 shadow-xxs"
          >
            <Film className="w-4 h-4 text-slate-500" />
            {isDownloading[`${data.id}-normal`] ? "Saving..." : `Download Video (Normal)${formatBytes(data.size)}`}
          </button>

          {/* Audio MP3 Download */}
          <button
            id={`dl-audio-${data.id}`}
            disabled={isDownloading[`${data.id}-audio`]}
            onClick={() => triggerDownload(data.music, "Audio", "mp3", "audio/mpeg")}
            className="px-4 py-3 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold rounded-xl text-xs flex items-center justify-center gap-2 border border-slate-250 cursor-pointer transition disabled:opacity-60"
          >
            <Music className="w-4 h-4 text-slate-500" />
            {isDownloading[`${data.id}-audio`] ? "Saving..." : "Download Audio (MP3)"}
          </button>

          {/* Cover Download options */}
          <button
            id={`dl-cover-${data.id}`}
            onClick={() => triggerDownload(data.cover, "Cover", "jpg", "image/jpeg")}
            className="px-4 py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2 border border-slate-200 cursor-pointer transition"
          >
            <ImageIcon className="w-4 h-4 text-slate-500" />
            Download Thumbnail
          </button>
        </div>
      </div>
    </div>
  );
}
