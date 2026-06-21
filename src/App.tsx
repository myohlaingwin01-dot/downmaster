import React, { useState, useEffect } from "react";
import {
  Link,
  Clipboard,
  Sparkles,
  AlertCircle,
  HelpCircle,
  Loader,
  X,
  History,
  Trash2,
} from "lucide-react";
import Header from "./components/Header";
import VideoCard, { formatBytes } from "./components/VideoCard";
import BatchList from "./components/BatchList";
import HistoryList from "./components/HistoryList";
import HelpSection from "./components/HelpSection";
import PreviewPlayer from "./components/PreviewPlayer";
import { TikTokVideoData, BatchItem, DownloadHistoryItem } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"downloader" | "history">("downloader");
  const [inputUrl, setInputUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Download processing state hooks
  const [singleVideoData, setSingleVideoData] = useState<TikTokVideoData | null>(null);
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [isDownloading, setIsDownloading] = useState<{ [key: string]: boolean }>({});

  // History list state hook
  const [history, setHistory] = useState<DownloadHistoryItem[]>([]);

  // Preview player configuration
  const [previewConfig, setPreviewConfig] = useState<{
    isOpen: boolean;
    title: string;
    mediaUrl: string;
    type: "video" | "audio";
    coverUrl: string;
    authorName?: string;
    authorUsername?: string;
    onDownload?: () => void;
  }>({
    isOpen: false,
    title: "",
    mediaUrl: "",
    type: "video",
    coverUrl: "",
  });

  // Load history from localStorage on startup
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem("tiksave_history");
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load local download history", e);
    }
  }, []);

  // Save history to local storage state
  const saveHistoryList = (newList: DownloadHistoryItem[]) => {
    setHistory(newList);
    try {
      localStorage.setItem("tiksave_history", JSON.stringify(newList));
    } catch (e) {
      console.error("Failed to persist local storage download history", e);
    }
  };

  // Safe filename sanitizer for downloads
  const sanitizeFilename = (title: string, author: string) => {
    const cleanTitle = title
      .substring(0, 40)
      .replace(/[^\w\s-]/gi, "")
      .trim()
      .replace(/\s+/g, "_");
    const cleanAuthor = author.replace(/[^\w\s-]/gi, "").trim();
    return `TikSave_@${cleanAuthor}_${cleanTitle || "video"}`;
  };

  // Add video to saved offline history list
  const addToHistory = (video: TikTokVideoData) => {
    // Check if item already exists
    const exists = history.some((item) => item.id === video.id);
    if (exists) return;

    const newItem: DownloadHistoryItem = {
      id: video.id,
      title: video.title,
      cover: video.cover,
      authorName: video.author.nickname,
      authorUsername: video.author.unique_id,
      downloadedAt: new Date().toISOString(),
      videoUrl: video.play,
      hdVideoUrl: video.hdplay,
      audioUrl: video.music,
      duration: video.duration,
    };

    const updated = [newItem, ...history];
    saveHistoryList(updated);
  };

  // Streaming download triggers matching the NodeJS custom Express proxy
  const handleDownloadFile = async (
    url: string,
    suffix: string,
    ext: string,
    contentType: string,
    customFilename?: string
  ) => {
    try {
      let finalFilename = `${customFilename || "TikSave"}.${ext}`;

      // If we have single video meta details, generate a pretty descriptive filename
      if (singleVideoData && !customFilename) {
        finalFilename = `${sanitizeFilename(singleVideoData.title, singleVideoData.author.unique_id)}_${suffix}.${ext}`;
      }

      const activeKey = `${singleVideoData?.id || "batch"}-${suffix.toLowerCase()}`;
      
      // Update download trigger loaders
      setIsDownloading((prev) => ({ ...prev, [activeKey]: true }));

      // Append anchor target trigger in document DOM
      const downloadUrl = `/api/download?url=${encodeURIComponent(url)}&name=${encodeURIComponent(finalFilename)}&type=${encodeURIComponent(contentType)}`;
      
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", finalFilename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Save to saved offline history
      if (singleVideoData) {
        addToHistory(singleVideoData);
      }

      // Add a brief timeout to disable double click, then clear loader
      setTimeout(() => {
        setIsDownloading((prev) => ({ ...prev, [activeKey]: false }));
      }, 1500);

    } catch (e) {
      console.error("Download failed to initiate", e);
    }
  };

  // Batch item downloader callback helper
  const handleBatchDownloadFile = async (
    url: string,
    suffix: string,
    ext: string,
    contentType: string,
    itemDefaultName: string
  ) => {
    try {
      const activeKey = `${itemDefaultName}-${ext}`;
      setIsDownloading((prev) => ({ ...prev, [activeKey]: true }));

      const finalFilename = `${itemDefaultName}_${suffix}.${ext}`;
      const downloadUrl = `/api/download?url=${encodeURIComponent(url)}&name=${encodeURIComponent(finalFilename)}&type=${encodeURIComponent(contentType)}`;

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", finalFilename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Grab batch item's parent details and store to history
      const matchingBatchItem = batchItems.find(
        (i) => i.videoData && (i.videoData.play === url || i.videoData.hdplay === url || i.videoData.music === url)
      );
      if (matchingBatchItem && matchingBatchItem.videoData) {
        addToHistory(matchingBatchItem.videoData);
      }

      setTimeout(() => {
        setIsDownloading((prev) => ({ ...prev, [activeKey]: false }));
      }, 1500);
    } catch (e) {
      console.error("Batch single download failed", e);
    }
  };

  // Handle sequential downloading of all checked batch items
  const handleDownloadSelectedBatch = async (type: "video" | "audio") => {
    const selected = batchItems.filter((item) => item.isSelected && item.status === "success" && item.videoData);
    if (selected.length === 0) return;

    // Run parallel or delayed triggers so browser processes sequential download prompts reliably
    for (let i = 0; i < selected.length; i++) {
      const item = selected[i];
      const video = item.videoData!;
      
      const fileUrl = type === "video" ? (video.hdplay || video.play) : video.music;
      const suffix = type === "video" ? "HD_NoWatermark" : "Audio";
      const ext = type === "video" ? "mp4" : "mp3";
      const contentType = type === "video" ? "video/mp4" : "audio/mpeg";
      const defaultName = `Batch_${sanitizeFilename(video.title, video.author.unique_id)}`;

      // Execute single downloading prompt
      handleBatchDownloadFile(fileUrl, suffix, ext, contentType, defaultName);

      // Add 800ms incremental delay to make sure chrome trigger prompt queues correctly
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  };

  // Copy-paste support triggers
  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputUrl(text);
        setError(null);
      }
    } catch (err) {
      // Browser didn't grant clipboard reading access or not supported in iframe. Fallback notice
      console.warn("Clipboard access rejected or not available in iframe. Input manually.", err);
    }
  };

  // Injects sample link so user can test the app instantly
  const injectSample = () => {
    setInputUrl("https://www.tiktok.com/@tiktok/video/7106263223129541934");
    setError(null);
  };

  // Main input extraction analysis pipeline
  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputUrl.trim()) return;

    setIsLoading(true);
    setError(null);
    setSingleVideoData(null);
    setBatchItems([]);

    // Split inputs by newline as batch capability
    const lines = inputUrl
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) {
      setError("Please paste at least one valid URL.");
      setIsLoading(false);
      return;
    }

    // Determine Single vs. Batch route
    if (lines.length === 1) {
      const url = lines[0];
      if (!url.includes("tiktok.com")) {
        setError("Invalid link style. Please paste a valid TikTok video short URL or long URL.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ urls: [url] }),
        });

        if (!response.ok) {
          throw new Error("Analysis failed. The service might be experiencing high load.");
        }

        const data = await response.json();
        const firstResult = data.results[0];

        if (firstResult && firstResult.success && firstResult.data) {
          setSingleVideoData(firstResult.data);
        } else {
          setError(firstResult?.error || "Could not fetch watermark-free video streams from this TikTok link.");
        }
      } catch (err: any) {
        console.error("Analysis network error:", err);
        setError(err.message || "Network error. Make sure your server is active.");
      } finally {
        setIsLoading(false);
      }
    } else {
      // BATCH extractions
      const initialBatch: BatchItem[] = lines.map((url, index) => ({
        id: `batch-${Date.now()}-${index}`,
        url,
        status: "idle",
        isSelected: false,
      }));

      setBatchItems(initialBatch);

      try {
        // Switch batch items to loading
        setBatchItems((prev) =>
          prev.map((item) => ({ ...item, status: "analyzing" }))
        );

        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ urls: lines }),
        });

        if (!response.ok) {
          throw new Error("Failed to process batch sequence on backend.");
        }

        const responseData = await response.json();
        const results = responseData.results;

        // Map results back to current queue state
        setBatchItems((prev) =>
          prev.map((item, idx) => {
            const correspondingResult = results[idx];
            if (correspondingResult && correspondingResult.success && correspondingResult.data) {
              return {
                ...item,
                status: "success",
                isSelected: true, // auto select parsed items
                videoData: correspondingResult.data,
              };
            } else {
              return {
                ...item,
                status: "error",
                isSelected: false,
                error: correspondingResult?.error || "Extraction failed.",
              };
            }
          })
        );
      } catch (err: any) {
        console.error("Batch fetching error:", err);
        setError("Batch resolution failed completely: " + err.message);
        setBatchItems((prev) =>
          prev.map((item) => ({ ...item, status: "error", error: err.message }))
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Toggle handlers for batch rows
  const handleToggleSelectBatchItem = (id: string) => {
    setBatchItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isSelected: !item.isSelected } : item
      )
    );
  };

  const handleToggleSelectAllBatchItems = () => {
    const allSelected = batchItems.length > 0 && batchItems.every((i) => i.isSelected);
    setBatchItems((prev) =>
      prev.map((item) => ({
        ...item,
        isSelected: item.status === "success" ? !allSelected : false,
      }))
    );
  };

  const handleRemoveBatchItem = (id: string) => {
    setBatchItems((prev) => prev.filter((item) => item.id !== id));
  };

  // History removal helpers
  const handleDeleteHistoryItem = (id: string) => {
    const updated = history.filter((item) => item.id !== id);
    saveHistoryList(updated);
  };

  const handleClearAllHistory = () => {
    const confirm = window.confirm("Are you sure you want to clear your local download history?");
    if (confirm) {
      saveHistoryList([]);
    }
  };

  // Overlay triggers for preview modal
  const openVideoPreview = (url: string, type: "video" | "audio") => {
    if (singleVideoData) {
      setPreviewConfig({
        isOpen: true,
        title: singleVideoData.title,
        mediaUrl: url,
        type,
        coverUrl: singleVideoData.cover,
        authorName: singleVideoData.author.nickname,
        authorUsername: singleVideoData.author.unique_id,
        onDownload: () =>
          handleDownloadFile(
            url,
            type === "video" ? "NoWatermark" : "Audio",
            type === "video" ? "mp4" : "mp3",
            type === "video" ? "video/mp4" : "audio/mpeg"
          ),
      });
    }
  };

  const openBatchPreview = (url: string, type: "video" | "audio", cover: string, title: string) => {
    setPreviewConfig({
      isOpen: true,
      title,
      mediaUrl: url,
      type,
      coverUrl: cover,
      onDownload: () => {
        const itemDefaultName = `Preview_${Date.now()}`;
        handleBatchDownloadFile(
          url,
          type === "video" ? "NoWatermark" : "Audio",
          type === "video" ? "mp4" : "mp3",
          type === "video" ? "video/mp4" : "audio/mpeg",
          itemDefaultName
        );
      },
    });
  };

  const openHistoryPreview = (url: string, type: "video" | "audio", cover: string, title: string) => {
    setPreviewConfig({
      isOpen: true,
      title,
      mediaUrl: url,
      type,
      coverUrl: cover,
      onDownload: () => {
        const itemDefaultName = `History_${Date.now()}`;
        handleBatchDownloadFile(
          url,
          type === "video" ? "NoWatermark" : "Audio",
          type === "video" ? "mp4" : "mp3",
          type === "video" ? "video/mp4" : "audio/mpeg",
          itemDefaultName
        );
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-55 selection:text-slate-900 antialiased">
      {/* Header bar and navigation links */}
      <Header
        historyCount={history.length}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Primary core page viewport */}
      <main className="flex-1 max-w-5xl mx-auto px-4 py-8 w-full space-y-10">
        {activeTab === "downloader" ? (
          <div className="space-y-10">
            {/* Input card view wrapper */}
            <section id="input-card" className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs max-w-3xl mx-auto space-y-6">
              <div className="space-y-2 text-center">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 font-sans">
                  TikTok Video Downloader
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Save watermark-free videos, original music audio tracks, and cover thumbnails instantly.
                </p>
              </div>

              {/* Paste URL Form */}
              <form onSubmit={handleAnalyze} className="space-y-4">
                <div className="relative rounded-2xl bg-slate-50 border border-slate-200 p-2 focus-within:border-indigo-500/50 focus-within:ring-4 focus-within:ring-indigo-100/50 transition-all duration-300">
                  <textarea
                    id="url-input-field"
                    value={inputUrl}
                    onChange={(e) => {
                      setInputUrl(e.target.value);
                      setError(null);
                    }}
                    placeholder="Paste TikTok video link here...&#10;(For batch downloading, paste multiple links on separate lines)"
                    rows={4}
                    disabled={isLoading}
                    className="w-full bg-transparent border-0 ring-0 focus:ring-0 text-slate-800 placeholder-slate-400 text-xs sm:text-sm resize-none focus:outline-none p-2 leading-relaxed font-medium"
                  />

                  {/* Keyboard paste and injection utility rows */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-2 px-1 text-slate-505">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        id="paste-clipboard-btn"
                        onClick={handlePasteFromClipboard}
                        className="p-1 px-2.5 rounded-lg hover:bg-slate-200/60 hover:text-slate-900 text-slate-500 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                        title="Paste text from your clipboard"
                      >
                        <Clipboard className="w-3.5 h-3.5" />
                        Paste
                      </button>
                      <button
                        type="button"
                        id="try-example-btn"
                        onClick={injectSample}
                        className="p-1 px-2.5 rounded-lg hover:bg-slate-200/60 hover:text-indigo-600 text-slate-500 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        Try an example
                      </button>
                    </div>

                    {inputUrl && (
                      <button
                        type="button"
                        id="clear-input-btn"
                        onClick={() => {
                          setInputUrl("");
                          setError(null);
                        }}
                        className="p-1 px-2 rounded-lg hover:bg-slate-200/60 text-slate-500 hover:text-slate-900 transition text-xs flex items-center gap-1"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Error Box */}
                {error && (
                  <div
                    id="analysis-error-banner"
                    className="p-4 bg-rose-50 border border-rose-100 text-rose-650 rounded-xl text-xs flex items-start gap-2.5 animate-in slide-in-from-top-1 duration-150"
                  >
                    <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5 text-rose-500" />
                    <p className="font-semibold leading-relaxed">{error}</p>
                  </div>
                )}

                {/* Submit button trigger */}
                <button
                  type="submit"
                  id="extract-btn"
                  disabled={isLoading || !inputUrl.trim()}
                  className="w-full bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs sm:text-sm py-3.5 px-6 rounded-2xl shadow-xs transition duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Analyzing Extracted Links...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 fill-white" />
                      Analyze & Extract Files
                    </>
                  )}
                </button>
              </form>
            </section>

          {/* Results sections */}
            {isLoading && batchItems.length === 0 && (
              <div id="loading-stage-indicator" className="text-center py-12 px-4 space-y-4 max-w-sm mx-auto">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs text-slate-500 font-bold">Communicating with TikTok CDN... Please wait.</p>
              </div>
            )}

            {/* Render single video results card */}
            {singleVideoData && !isLoading && (
              <section id="single-result-card" className="space-y-4">
                <div className="max-w-3xl mx-auto flex items-center justify-between text-slate-500 text-xs px-2">
                  <span className="font-bold uppercase tracking-wider text-slate-400">Extracted Video Source</span>
                  <button
                    id="close-single-res-btn"
                    onClick={() => setSingleVideoData(null)}
                    className="hover:text-slate-900 flex items-center gap-1 transition font-bold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Close
                  </button>
                </div>
                <VideoCard
                  data={singleVideoData}
                  onPreview={openVideoPreview}
                  onDownload={handleDownloadFile}
                  isDownloading={isDownloading}
                />
              </section>
            )}

            {/* Render batch processing list elements */}
            {batchItems.length > 0 && (
              <section id="batch-results-list">
                <BatchList
                  items={batchItems}
                  onToggleSelect={handleToggleSelectBatchItem}
                  onToggleSelectAll={handleToggleSelectAllBatchItems}
                  onRemoveItem={handleRemoveBatchItem}
                  onPreview={openBatchPreview}
                  onDownload={handleBatchDownloadFile}
                  isDownloading={isDownloading}
                  onDownloadSelected={handleDownloadSelectedBatch}
                />
              </section>
            )}

            {/* General FAQs/Tips instruction helper boards */}
            {!singleVideoData && batchItems.length === 0 && <HelpSection />}
          </div>
        ) : (
          /* Offline Saved History viewport */
          <HistoryList
            items={history}
            onPlay={openHistoryPreview}
            onDownloadAgain={handleBatchDownloadFile}
            onDeleteItem={handleDeleteHistoryItem}
            onClearAll={handleClearAllHistory}
          />
        )}
      </main>

      {/* Built-in Video and Sound Previewer Element Modal overlay */}
      <PreviewPlayer
        isOpen={previewConfig.isOpen}
        onClose={() => setPreviewConfig((prev) => ({ ...prev, isOpen: false }))}
        title={previewConfig.title}
        mediaUrl={previewConfig.mediaUrl}
        type={previewConfig.type}
        coverUrl={previewConfig.coverUrl}
        authorName={previewConfig.authorName}
        authorUsername={previewConfig.authorUsername}
        onDownload={previewConfig.onDownload}
      />

      {/* Footer copyright label */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-slate-500 text-[11px] font-mono leading-relaxed mt-12 shrink-0">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 SnapStream. Save respectful publishers' content offline. No user login required.</p>
          <p className="text-slate-400 font-bold">Privacy offline persistence guarantee.</p>
        </div>
      </footer>
    </div>
  );
}
