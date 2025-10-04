import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Palette, Type, Layout } from "lucide-react";
import type { CaptionStyle } from "@shared/types";

interface CaptionCustomizerProps {
  style: CaptionStyle;
  onChange: (style: CaptionStyle) => void;
}

export function CaptionCustomizer({ style, onChange }: CaptionCustomizerProps) {
  const handleFontSizeChange = (value: number[]) => {
    onChange({ ...style, fontSize: value[0] });
  };

  const handleOpacityChange = (value: number[]) => {
    onChange({ ...style, backgroundOpacity: value[0] });
  };

  const handleColorChange = (field: 'color' | 'backgroundColor', value: string) => {
    onChange({ ...style, [field]: value });
  };

  const handlePositionChange = (vertical: CaptionStyle['position']['vertical'], horizontal: CaptionStyle['position']['horizontal']) => {
    onChange({ ...style, position: { vertical, horizontal } });
  };

  const positions: Array<{ v: CaptionStyle['position']['vertical']; h: CaptionStyle['position']['horizontal'] }> = [
    { v: 'top', h: 'left' }, { v: 'top', h: 'center' }, { v: 'top', h: 'right' },
    { v: 'center', h: 'left' }, { v: 'center', h: 'center' }, { v: 'center', h: 'right' },
    { v: 'bottom', h: 'left' }, { v: 'bottom', h: 'center' }, { v: 'bottom', h: 'right' },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
        <CardTitle className="text-base font-semibold">Caption Customization</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Type className="h-4 w-4 text-muted-foreground" />
            <Label className="text-sm font-medium">Font Size: {style.fontSize}px</Label>
          </div>
          <Slider
            value={[style.fontSize]}
            onValueChange={handleFontSizeChange}
            min={24}
            max={64}
            step={2}
            data-testid="slider-font-size"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Layout className="h-4 w-4 text-muted-foreground" />
            <Label className="text-sm font-medium">Position</Label>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {positions.map((pos, idx) => {
              const isActive = style.position.vertical === pos.v && style.position.horizontal === pos.h;
              return (
                <button
                  key={idx}
                  onClick={() => handlePositionChange(pos.v, pos.h)}
                  className={`h-10 rounded-md border transition-colors hover-elevate ${
                    isActive
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background border-border'
                  }`}
                  data-testid={`button-position-${pos.v}-${pos.h}`}
                />
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-muted-foreground" />
            <Label className="text-sm font-medium">Colors</Label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="text-color" className="text-xs text-muted-foreground">
                Text Color
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="text-color"
                  type="color"
                  value={style.color}
                  onChange={(e) => handleColorChange('color', e.target.value)}
                  className="h-10 w-14 p-1 cursor-pointer"
                  data-testid="input-text-color"
                />
                <Input
                  type="text"
                  value={style.color}
                  onChange={(e) => handleColorChange('color', e.target.value)}
                  className="h-10 flex-1 font-mono text-sm"
                  data-testid="input-text-color-hex"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bg-color" className="text-xs text-muted-foreground">
                Background
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="bg-color"
                  type="color"
                  value={style.backgroundColor}
                  onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                  className="h-10 w-14 p-1 cursor-pointer"
                  data-testid="input-bg-color"
                />
                <Input
                  type="text"
                  value={style.backgroundColor}
                  onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                  className="h-10 flex-1 font-mono text-sm"
                  data-testid="input-bg-color-hex"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium">Background Opacity: {style.backgroundOpacity}%</Label>
          <Slider
            value={[style.backgroundOpacity]}
            onValueChange={handleOpacityChange}
            min={0}
            max={100}
            step={5}
            data-testid="slider-bg-opacity"
          />
        </div>
      </CardContent>
    </Card>
  );
}
