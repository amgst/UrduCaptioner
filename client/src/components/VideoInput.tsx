import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Youtube, X, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface VideoInputProps {
  onVideoLoad?: (data: {
    id: string;
    videoId: string;
    title: string;
    thumbnail: string;
    captions: any[];
    url: string;
  }) => void;
}

export function VideoInput({ onVideoLoad }: VideoInputProps) {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const validateYoutubeUrl = (url: string) => {
    const patterns = [
      /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/,
      /^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=.+$/,
      /^(https?:\/\/)?(www\.)?youtu\.be\/.+$/,
    ];
    return patterns.some(pattern => pattern.test(url));
  };

  const handleFetchVideo = async () => {
    setError("");
    
    if (!url) {
      setError("Please enter a YouTube URL");
      return;
    }

    if (!validateYoutubeUrl(url)) {
      setError("Please enter a valid YouTube URL");
      return;
    }

    setIsLoading(true);
    
    try {
      const res = await apiRequest('POST', '/api/video/info', { url });
      const data = await res.json();
      
      onVideoLoad?.({ ...data, url });
    } catch (err: any) {
      setError(err.message || "Failed to fetch video. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setUrl("");
    setError("");
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="youtube-url" className="block text-sm font-medium mb-2">
              YouTube Video URL
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Youtube className="h-5 w-5" />
              </div>
              <Input
                id="youtube-url"
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleFetchVideo()}
                className="pl-11 pr-10 h-14"
                data-testid="input-youtube-url"
              />
              {url && (
                <button
                  onClick={handleClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  data-testid="button-clear-url"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            {error && (
              <p className="text-sm text-destructive mt-2" data-testid="text-error">
                {error}
              </p>
            )}
          </div>
          <Button
            onClick={handleFetchVideo}
            disabled={isLoading}
            className="w-full h-12"
            data-testid="button-fetch-video"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Loading Video...
              </>
            ) : (
              "Fetch Video & Generate Captions"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
