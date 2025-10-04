export interface CaptionStyle {
  fontSize: number;
  position: {
    vertical: "top" | "center" | "bottom";
    horizontal: "left" | "center" | "right";
  };
  color: string;
  backgroundColor: string;
  backgroundOpacity: number;
}
