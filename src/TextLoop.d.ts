import type { CSSProperties } from "react";

export type TextLoopProps = {
  text?: string;
  shape?: "wave" | "line" | "arch" | "circle" | "infinity";
  path?: string;
  speed?: number;
  direction?: "forward" | "backward";
  separator?: string;
  curviness?: number;
  tilt?: number;
  fontSize?: number;
  fontWeight?: number | string;
  letterSpacing?: number;
  uppercase?: boolean;
  color?: string;
  ribbon?: boolean;
  ribbonColor?: string;
  ribbonWidth?: number;
  edgeFade?: number;
  pauseOnHover?: boolean;
  cross?: boolean;
  crossColor?: string;
  crossAngle?: number;
  draggable?: boolean;
  scrollBoost?: number;
  outline?: boolean;
  outlineWidth?: number;
  className?: string;
  style?: CSSProperties;
};

export default function TextLoop(props: TextLoopProps): JSX.Element;
