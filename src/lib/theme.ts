import {
  getContrastRatio,
  getGradientColors,
  getReadableTextColor,
  rotateHue,
} from "./color.ts";

export type Mode = "auto" | "light" | "dark";
export type ColorSet = {
  mode: Mode;
  primary: string;
  secondary: SecondaryChoice;
  text: TextChoice;
};

export const FONT_OPTIONS = [
  null,
  "font-sans",
  "font-serif",
  "font-mono",
  "font-mono-serif",
  "font-comic",
] as const;

export type FontOption = (typeof FONT_OPTIONS)[number];

export type UserFontPrefs = {
  headings: {
    font: FontOption;
    case?: "uppercase" | "lowercase";
  };
  body: {
    font: FontOption;
    case?: "uppercase" | "lowercase";
  };
  labels: {
    font: FontOption;
    case?: "uppercase" | "lowercase";
  };
};

const ANGLES = {
  complementary: 180,
  analogous: 30,
  triadic: 120,
  splitComplementary: 150,
} as const;

export type SecondaryChoice = "solid" | "sameHue" | keyof typeof ANGLES;
export const SECONDARY_CHOICES: SecondaryChoice[] = [
  "solid",
  "complementary",
  "analogous",
  "triadic",
  "splitComplementary",
  "sameHue",
];
export const TEXT_CHOICES = [
  "auto",
  "complementary",
  "triadic",
  "splitComplementary",
] as const;
export type TextChoice = (typeof TEXT_CHOICES)[number];

export function secondaryColorFor(
  primary: string,
  choice: SecondaryChoice,
): [string, string] {
  if (choice === "solid") return [primary, primary];
  if (choice === "sameHue") return getGradientColors(primary);
  return [primary, rotateHue(primary, ANGLES[choice])];
}

export function textColorFor(
  primary: string,
  choice: TextChoice,
): string | null {
  if (choice === "auto") return getReadableTextColor(primary);
  const color = rotateHue(primary, ANGLES[choice]);
  return getContrastRatio(color, primary) >= 3 ? color : null;
}
