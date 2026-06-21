import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Route: Analyze TikTok URLs
  app.post("/api/analyze", async (req, res) => {
    try {
      const { urls } = req.body;

      if (!urls || !Array.isArray(urls)) {
        return res.status(400).json({ error: "Invalid request format. 'urls' must be an array of strings." });
      }

      if (urls.length === 0) {
        return res.status(400).json({ error: "No URLs provided." });
      }

      // Limit concurrent processing to prevent severe rate limiting
      const maxUrls = 10;
      const targetUrls = urls.slice(0, maxUrls);

      const results = await Promise.all(
        targetUrls.map(async (url) => {
          const trimmedUrl = url.trim();
          if (!trimmedUrl) {
            return { url: trimmedUrl, success: false, error: "Empty URL provided." };
          }

          // Check if it's a likely TikTok or general URL
          if (!trimmedUrl.includes("tiktok.com")) {
            return { url: trimmedUrl, success: false, error: "Not a valid TikTok URL." };
          }

          try {
            const response = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(trimmedUrl)}&hd=1`);
            if (!response.ok) {
              return { url: trimmedUrl, success: false, error: `TikWM status error: ${response.statusText}` };
            }

            const json = await response.json();
            if (json.code === 0 && json.data) {
              return {
                url: trimmedUrl,
                success: true,
                data: json.data,
              };
            } else {
              return {
                url: trimmedUrl,
                success: false,
                error: json.msg || "Failed to parse video. The link might be private or deleted.",
              };
            }
          } catch (err: any) {
            console.error(`Error resolving ${trimmedUrl}:`, err);
            return { url: trimmedUrl, success: false, error: err.message || "Network error occurred." };
          }
        })
      );

      res.json({ results });
    } catch (error: any) {
      console.error("Analyze error:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred during analysis." });
    }
  });

  // API Route: Download stream proxy (resolves CORS issues and triggers direct browser attachment download)
  app.get("/api/download", async (req, res) => {
    try {
      const fileUrl = req.query.url as string;
      const fileName = (req.query.name as string) || "tiktok_video.mp4";
      const contentType = (req.query.type as string) || "video/mp4";

      if (!fileUrl) {
        return res.status(400).json({ error: "Missing 'url' query parameter." });
      }

      console.log(`[PROXY] Fetching file from: ${fileUrl}`);
      const response = await fetch(fileUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Referer": "https://www.tiktok.com/",
        }
      });

      if (!response.ok) {
        console.error(`[PROXY] Original download failed with status ${response.status}: ${response.statusText}`);
        return res.status(response.status).send(`Failed to stream content from TikTok or TikWM content delivery network: ${response.statusText}`);
      }

      const headers = new Headers();
      // Ensure the file is downloaded with a nice clean sanitized filename rather than opening in-tab
      headers.set("Content-Disposition", `attachment; filename="${encodeURIComponent(fileName)}"`);
      headers.set("Content-Type", contentType);
      
      const contentLength = response.headers.get("content-length");
      if (contentLength) {
        headers.set("Content-Length", contentLength);
      }

      res.writeHead(response.status, Object.fromEntries(headers.entries()));

      // Pipe the body response stream
      if (response.body) {
        const reader = response.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(value);
        }
      }
      res.end();
    } catch (error: any) {
      console.error("[PROXY] Streaming service error:", error);
      if (!res.headersSent) {
        res.status(500).send("Streaming failed on server side: " + (error.message || "Unknown error"));
      }
    }
  });

  // Serve static assets out of the Vite client pipeline
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite Middleware.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully active on: http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical: Failed to boot custom Express + Vite server:", err);
});
