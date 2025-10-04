import { VideoInput } from '../VideoInput';

export default function VideoInputExample() {
  return (
    <div className="max-w-3xl mx-auto p-6">
      <VideoInput onVideoLoad={(url) => console.log('Video loaded:', url)} />
    </div>
  );
}
