import { useState } from 'react';
import { CaptionCustomizer } from '../CaptionCustomizer';
import type { CaptionStyle } from '@shared/types';

export default function CaptionCustomizerExample() {
  const [style, setStyle] = useState<CaptionStyle>({
    fontSize: 32,
    position: { vertical: "bottom", horizontal: "center" },
    color: "#ffffff",
    backgroundColor: "#000000",
    backgroundOpacity: 60,
  });

  return (
    <div className="max-w-2xl mx-auto p-6">
      <CaptionCustomizer
        style={style}
        onChange={(newStyle) => {
          setStyle(newStyle);
          console.log('Style updated:', newStyle);
        }}
      />
    </div>
  );
}
