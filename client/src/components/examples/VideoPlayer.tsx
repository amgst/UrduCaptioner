import { VideoPlayer } from '../VideoPlayer';

export default function VideoPlayerExample() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <VideoPlayer
        videoUrl="https://youtube.com/watch?v=dQw4w9WgXcQ"
        caption="یہ ایک نمونہ اردو کیپشن ہے"
        captionStyle={{
          fontSize: 32,
          position: { vertical: "bottom", horizontal: "center" },
          color: "#ffffff",
          backgroundColor: "#000000",
          backgroundOpacity: 60,
        }}
      />
    </div>
  );
}
