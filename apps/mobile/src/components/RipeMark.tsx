import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "@/theme";

type Props = {
  size?: number; // width and height in points
  variant?: "light" | "dark"; // light = for light backgrounds (plum seed), dark = for dark backgrounds (cream seed)
};

// The Ripe logo mark: four ring segments in the stage colours, a leaf and a seed.
// Paths copied from assets/brand/ripe-mark.svg (docs/BRANDING.md). Vector, so it's sharp at any size.
export function RipeMark({ size = 32, variant = "light" }: Props) {
  const seed = variant === "light" ? colors.plum : colors.cream;
  const ring = { fill: "none", strokeWidth: 13, strokeLinecap: "round" } as const;

  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityLabel="Ripe logo">
      <Path d="M69.34 25.11 A40 40 0 0 1 98.89 54.66" stroke={colors.sprout} {...ring} />
      <Path d="M98.89 73.34 A40 40 0 0 1 69.34 102.89" stroke={colors.zest} {...ring} />
      <Path d="M50.66 102.89 A40 40 0 0 1 21.11 73.34" stroke={colors.amber} {...ring} />
      <Path d="M21.11 54.66 A40 40 0 0 1 50.66 25.11" stroke={colors.ripe} {...ring} />
      <Path d="M60 22 C60 10 68 4 82 4 C82 16 74 22 60 22 Z" fill={colors.sprout} />
      <Circle cx={60} cy={64} r={11} fill={seed} />
    </Svg>
  );
}
