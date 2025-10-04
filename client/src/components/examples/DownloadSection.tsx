import { DownloadSection } from '../DownloadSection';

export default function DownloadSectionExample() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <DownloadSection
        videoTitle="my_youtube_video"
        onDownload={(quality, filename) => console.log('Download:', quality, filename)}
      />
    </div>
  );
}
