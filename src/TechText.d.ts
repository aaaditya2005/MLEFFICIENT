import type { CSSProperties } from "react";

export type TechTextProps = {
  text?: string;
  fontFamily?: string;
  fontWeight?: number | string;
  fontSize?: number;
  letterSpacing?: number;
  color?: string;
  accentColor?: string;
  align?: "left" | "center" | "right";
  reach?: number;
  softness?: number;
  dashLength?: number;
  dashGap?: number;
  strokeWidth?: number;
  lineStyle?: "dashed" | "solid" | "dotted";
  reveal?: "letter" | "word" | "line";
  specks?: number;
  selection?: boolean;
  labels?: boolean;
  draggable?: boolean;
  bounce?: number;
  sweep?: boolean;
  speed?: number;
  clickKick?: boolean;
  intro?: "none" | "sweep" | "fade";
  introDuration?: number;
  guides?: boolean;
  className?: string;
  style?: CSSProperties;
};

export default function TechText(props: TechTextProps): JSX.Element;
