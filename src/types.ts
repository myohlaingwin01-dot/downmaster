export interface TikTokAuthor {
  id: string;
  unique_id: string; // username
  nickname: string;
  avatar: string;
}

export interface TikTokMusicInfo {
  id: string;
  title: string;
  play: string; // song MP3 url
  author: string;
  cover: string;
  duration: number;
}

export interface TikTokVideoData {
  id: string;
  title: string;
  cover: string;
  origin_cover: string;
  play: string; // watermark-free video url
  wmplay: string; // watermarked video url
  hdplay?: string; // HD watermark-free video url if available
  size?: number; // size in bytes
  wm_size?: number;
  hd_size?: number;
  music: string; // Direct audio URL
  music_info: TikTokMusicInfo;
  author: TikTokAuthor;
  play_count: number;
  digg_count: number;
  comment_count: number;
  share_count: number;
  download_count: number;
  duration: number;
  create_time?: number;
}

export interface BatchItem {
  id: string;
  url: string;
  status: "idle" | "analyzing" | "success" | "error";
  error?: string;
  videoData?: TikTokVideoData;
  isSelected: boolean;
}

export interface DownloadHistoryItem {
  id: string;
  title: string;
  cover: string;
  authorName: string;
  authorUsername: string;
  downloadedAt: string;
  videoUrl: string;
  hdVideoUrl?: string;
  audioUrl: string;
  duration: number;
}
