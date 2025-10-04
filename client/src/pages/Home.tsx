import { useState } from "react";
import { Header } from "@/components/Header";
import { VideoInput } from "@/components/VideoInput";
import { VideoPlayer } from "@/components/VideoPlayer";
import { CaptionCustomizer } from "@/components/CaptionCustomizer";
import { DownloadSection } from "@/components/DownloadSection";
import type { CaptionStyle } from "@shared/types";

export default function Home() {
  const [videoData, setVideoData] = useState<any>(null);
  const [urduCaptions, setUrduCaptions] = useState<any[]>([]);
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>({
    fontSize: 32,
    position: { vertical: "bottom", horizontal: "center" },
    color: "#ffffff",
    backgroundColor: "#000000",
    backgroundOpacity: 60,
  });

  const currentCaption = urduCaptions.length > 0 
    ? urduCaptions[0]?.text 
    : videoData?.captions?.[0]?.text || "";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Generate Urdu Captions for YouTube Videos</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Enter a YouTube URL, customize your caption style, and download the video with embedded Urdu subtitles
            </p>
          </div>

          {!videoData && (
            <div className="max-w-3xl mx-auto">
              <VideoInput onVideoLoad={setVideoData} />
            </div>
          )}

          {videoData && (
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <VideoPlayer
                  videoUrl={videoData.url}
                  caption={currentCaption}
                  captionStyle={captionStyle}
                />
                
                <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                  <div>
                    <p className="text-sm font-medium">{videoData.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {videoData.captions?.length || 0} captions available
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setVideoData(null);
                      setUrduCaptions([]);
                    }}
                    className="text-sm text-primary hover:underline"
                    data-testid="button-change-video"
                  >
                    Change Video
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                <CaptionCustomizer
                  style={captionStyle}
                  onChange={setCaptionStyle}
                />
                <DownloadSection
                  videoTitle={videoData.title?.replace(/[^a-zA-Z0-9]/g, '_') || 'video'}
                  jobId={videoData.id}
                  videoUrl={videoData.url}
                  captionStyle={captionStyle}
                  urduCaptions={urduCaptions.length > 0 ? urduCaptions : videoData.captions}
                  onTranslate={setUrduCaptions}
                />
              </div>
            </div>
          )}

          {!videoData && (
            <div className="max-w-4xl mx-auto mt-16">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center space-y-2">
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-xl font-bold text-primary">1</span>
                  </div>
                  <h3 className="font-semibold">Enter URL</h3>
                  <p className="text-sm text-muted-foreground">
                    Paste your YouTube video link
                  </p>
                </div>
                <div className="text-center space-y-2">
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-xl font-bold text-primary">2</span>
                  </div>
                  <h3 className="font-semibold">Customize</h3>
                  <p className="text-sm text-muted-foreground">
                    Adjust caption style and position
                  </p>
                </div>
                <div className="text-center space-y-2">
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-xl font-bold text-primary">3</span>
                  </div>
                  <h3 className="font-semibold">Download</h3>
                  <p className="text-sm text-muted-foreground">
                    Get your video with Urdu captions
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
