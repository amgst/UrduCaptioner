import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Download, FileVideo, CheckCircle2, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { CaptionStyle } from "@shared/types";

interface DownloadSectionProps {
  videoTitle?: string;
  jobId?: string;
  videoUrl?: string;
  captionStyle?: CaptionStyle;
  urduCaptions?: any[];
  onTranslate?: (urduCaptions: any[]) => void;
}

export function DownloadSection({ 
  videoTitle = "video", 
  jobId,
  videoUrl,
  captionStyle,
  urduCaptions,
  onTranslate
}: DownloadSectionProps) {
  const [quality, setQuality] = useState("720p");
  const [filename, setFilename] = useState(`${videoTitle}_urdu_captions.mp4`);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");

  const handleTranslate = async () => {
    if (!jobId) return;
    
    setIsTranslating(true);
    try {
      const res = await apiRequest('POST', '/api/video/translate', { 
        jobId,
        captions: urduCaptions || []
      });
      const data = await res.json();
      
      onTranslate?.(data.urduCaptions);
    } catch (err: any) {
      console.error("Translation failed:", err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleDownload = async () => {
    if (!jobId || !videoUrl || !captionStyle) return;

    setIsProcessing(true);
    setProgress(0);
    setIsComplete(false);

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 500);

    try {
      const res = await apiRequest('POST', '/api/video/process', { 
        jobId,
        url: videoUrl,
        style: captionStyle
      });
      const data = await res.json();
      
      clearInterval(interval);
      setProgress(100);
      setDownloadUrl(data.downloadUrl);
      setIsComplete(true);
    } catch (err: any) {
      console.error("Processing failed:", err);
      clearInterval(interval);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
        <CardTitle className="text-base font-semibold">Download Video</CardTitle>
        <FileVideo className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-4">
        {!urduCaptions && (
          <Button
            onClick={handleTranslate}
            disabled={isTranslating || !jobId}
            className="w-full h-12"
            data-testid="button-translate"
          >
            {isTranslating ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Translating to Urdu...
              </>
            ) : (
              "Translate Captions to Urdu"
            )}
          </Button>
        )}

        {urduCaptions && (
          <>
            <div className="space-y-2">
              <Label htmlFor="quality" className="text-sm font-medium">
                Video Quality
              </Label>
              <Select value={quality} onValueChange={setQuality}>
                <SelectTrigger id="quality" data-testid="select-quality">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1080p">1080p - Full HD</SelectItem>
                  <SelectItem value="720p">720p - HD</SelectItem>
                  <SelectItem value="480p">480p - SD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filename" className="text-sm font-medium">
                File Name
              </Label>
              <Input
                id="filename"
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="h-10"
                data-testid="input-filename"
              />
            </div>

            {isProcessing && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Processing video...</span>
                  <span className="font-mono text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" data-testid="progress-download" />
              </div>
            )}

            {isComplete && downloadUrl && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 p-3 rounded-md bg-chart-2/10 text-chart-2">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-sm font-medium">Video ready for download!</span>
                </div>
                <a
                  href={downloadUrl}
                  download={filename}
                  className="block"
                >
                  <Button variant="outline" className="w-full h-12">
                    <Download className="mr-2 h-5 w-5" />
                    Download Now
                  </Button>
                </a>
              </div>
            )}

            {!isComplete && (
              <Button
                onClick={handleDownload}
                disabled={isProcessing}
                className="w-full h-12"
                data-testid="button-download"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-5 w-5" />
                    Download MP4 with Urdu Captions
                  </>
                )}
              </Button>
            )}

            <p className="text-xs text-muted-foreground text-center">
              The video will be rendered with embedded Urdu captions
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
