import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import ytdl from "@distube/ytdl-core";
import { YoutubeTranscript } from "youtube-transcript";
import OpenAI from "openai";
import path from "path";
import fs from "fs/promises";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";

ffmpeg.setFfmpegPath(ffmpegPath.path);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface Caption {
  text: string;
  start: number;
  duration: number;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/video/info", async (req, res) => {
    try {
      const { url } = req.body;
      
      if (!url) {
        return res.status(400).json({ error: "URL is required" });
      }

      const videoId = ytdl.getVideoID(url);
      const info = await ytdl.getInfo(url);
      
      let captions: Caption[] = [];
      try {
        const transcript = await YoutubeTranscript.fetchTranscript(videoId);
        captions = transcript.map((item: any) => ({
          text: item.text,
          start: item.offset / 1000,
          duration: item.duration / 1000,
        }));
      } catch (error) {
        console.log("No captions available for this video");
      }

      const job = await storage.createVideoJob({
        youtubeUrl: url,
        videoId,
        title: info.videoDetails.title,
      });

      if (captions.length > 0) {
        await storage.updateVideoJobCaptions(job.id, captions, null);
      }

      res.json({
        id: job.id,
        videoId,
        title: info.videoDetails.title,
        thumbnail: info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1]?.url,
        captions,
      });
    } catch (error: any) {
      console.error("Error fetching video info:", error);
      res.status(500).json({ error: error.message || "Failed to fetch video info" });
    }
  });

  app.post("/api/video/translate", async (req, res) => {
    try {
      const { jobId, captions } = req.body;

      if (!jobId || !captions || !Array.isArray(captions)) {
        return res.status(400).json({ error: "Job ID and captions are required" });
      }

      const captionTexts = captions.map((c: Caption) => c.text).join("\n");

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a professional translator. Translate the following English text to Urdu. Maintain the same number of lines. Only provide the translation, no explanations.",
          },
          {
            role: "user",
            content: captionTexts,
          },
        ],
      });

      const translatedText = completion.choices[0]?.message?.content || "";
      const translatedLines = translatedText.split("\n");

      const urduCaptions = captions.map((caption: Caption, index: number) => ({
        ...caption,
        text: translatedLines[index] || caption.text,
      }));

      await storage.updateVideoJobCaptions(jobId, captions, urduCaptions);

      res.json({ urduCaptions });
    } catch (error: any) {
      console.error("Error translating captions:", error);
      res.status(500).json({ error: error.message || "Failed to translate captions" });
    }
  });

  app.post("/api/video/process", async (req, res) => {
    try {
      const { jobId, url, style } = req.body;

      if (!jobId || !url || !style) {
        return res.status(400).json({ error: "Job ID, URL, and style are required" });
      }

      const job = await storage.getVideoJob(jobId);
      if (!job || !job.urduCaptions) {
        return res.status(404).json({ error: "Job not found or no Urdu captions available" });
      }

      await storage.updateVideoJobStatus(jobId, "processing");

      const videoInfo = await ytdl.getInfo(url);
      const format = ytdl.chooseFormat(videoInfo.formats, { quality: '18' });
      
      const outputDir = path.join(process.cwd(), "public", "downloads");
      await fs.mkdir(outputDir, { recursive: true });
      
      const outputPath = path.join(outputDir, `${jobId}.mp4`);
      const srtPath = path.join(outputDir, `${jobId}.srt`);

      const srtContent = (job.urduCaptions as Caption[]).map((caption, index) => {
        const startTime = formatSrtTime(caption.start);
        const endTime = formatSrtTime(caption.start + caption.duration);
        return `${index + 1}\n${startTime} --> ${endTime}\n${caption.text}\n`;
      }).join('\n');

      await fs.writeFile(srtPath, srtContent, 'utf-8');

      return new Promise<void>((resolve, reject) => {
        ffmpeg(format.url)
          .outputOptions([
            `-vf subtitles=${srtPath}:force_style='FontName=Noto Nastaliq Urdu,FontSize=${style.fontSize},PrimaryColour=${hexToAssColor(style.color)},OutlineColour=${hexToAssColor(style.backgroundColor)},BorderStyle=3,Outline=2,Shadow=0,MarginV=${getMarginV(style.position.vertical)},Alignment=${getAlignment(style.position)}'`
          ])
          .output(outputPath)
          .on('end', async () => {
            await storage.updateVideoJobStatus(jobId, "completed");
            await fs.unlink(srtPath).catch(() => {});
            res.json({
              downloadUrl: `/downloads/${jobId}.mp4`,
              status: "completed"
            });
            resolve();
          })
          .on('error', async (err: Error) => {
            console.error('FFmpeg error:', err);
            await storage.updateVideoJobStatus(jobId, "failed");
            await fs.unlink(srtPath).catch(() => {});
            res.status(500).json({ error: "Video processing failed" });
            reject(err);
          })
          .run();
      });
    } catch (error: any) {
      console.error("Error processing video:", error);
      res.status(500).json({ error: error.message || "Failed to process video" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function formatSrtTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function hexToAssColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `&H${b.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${r.toString(16).padStart(2, '0')}&`;
}

function getMarginV(vertical: string): number {
  if (vertical === 'top') return 50;
  if (vertical === 'center') return 0;
  return 30;
}

function getAlignment(position: { vertical: string; horizontal: string }): number {
  const alignmentMap: Record<string, number> = {
    'bottom-left': 1, 'bottom-center': 2, 'bottom-right': 3,
    'center-left': 4, 'center-center': 5, 'center-right': 6,
    'top-left': 7, 'top-center': 8, 'top-right': 9,
  };
  return alignmentMap[`${position.vertical}-${position.horizontal}`] || 2;
}
