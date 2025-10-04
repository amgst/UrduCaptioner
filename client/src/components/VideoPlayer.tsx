import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CaptionStyle } from "@shared/types";

interface VideoPlayerProps {
  videoUrl: string;
  caption?: string;
  captionStyle?: CaptionStyle;
}

export function VideoPlayer({ videoUrl, caption, captionStyle }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const getVideoId = (url: string) => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const videoId = getVideoId(videoUrl);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
    console.log(isPlaying ? 'Paused' : 'Playing');
  };

  const getPositionClasses = () => {
    if (!captionStyle) return "bottom-8 left-1/2 -translate-x-1/2";
    
    const { vertical, horizontal } = captionStyle.position;
    
    let classes = "";
    
    if (vertical === "top") classes += "top-8 ";
    else if (vertical === "center") classes += "top-1/2 -translate-y-1/2 ";
    else classes += "bottom-8 ";
    
    if (horizontal === "left") classes += "left-8 ";
    else if (horizontal === "center") classes += "left-1/2 -translate-x-1/2 ";
    else classes += "right-8 ";
    
    return classes;
  };

  const getCaptionBackgroundStyle = () => {
    if (!captionStyle) return {};
    
    const opacity = captionStyle.backgroundOpacity / 100;
    const bgColor = captionStyle.backgroundColor;
    
    return {
      backgroundColor: `${bgColor}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`,
    };
  };

  return (
    <Card>
      <CardContent className="p-0">
        <div className="relative aspect-video bg-black rounded-t-lg overflow-hidden group">
          {videoId ? (
            <img
              src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
              alt="Video thumbnail"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <p>Invalid video URL</p>
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40" />
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="icon"
              variant="secondary"
              className="h-16 w-16 rounded-full backdrop-blur-sm"
              onClick={togglePlay}
              data-testid="button-play-pause"
            >
              {isPlaying ? (
                <Pause className="h-8 w-8" />
              ) : (
                <Play className="h-8 w-8 ml-1" />
              )}
            </Button>
          </div>
          
          {caption && (
            <div className={`absolute ${getPositionClasses()} max-w-[90%]`}>
              <div
                className="px-4 py-2 rounded-md backdrop-blur-sm"
                style={getCaptionBackgroundStyle()}
              >
                <p
                  className="font-urdu leading-relaxed"
                  style={{
                    fontSize: `${captionStyle?.fontSize || 32}px`,
                    color: captionStyle?.color || '#ffffff',
                    direction: 'rtl',
                    textAlign: 'center',
                  }}
                  data-testid="text-caption"
                >
                  {caption}
                </p>
              </div>
            </div>
          )}
          
          <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 text-white text-sm font-mono">
            <span data-testid="text-timestamp">{Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')}</span>
            <div className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full" style={{ width: '35%' }} />
            </div>
            <span>3:24</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
