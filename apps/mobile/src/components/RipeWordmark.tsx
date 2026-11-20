import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/theme";
import { RipeMark } from "./RipeMark";

type Props = {
  markSize?: number;
  variant?: "light" | "dark";
};

// Logo + the word "ripe", following docs/BRANDING.md:
// lowercase, Outfit 700, letter spacing -0.05em, word ≈ 75% of the mark's height,
// gap ≈ 15% of the mark's height, Plum on light backgrounds (Cream on dark).
export function RipeWordmark({ markSize = 30, variant = "light" }: Props) {
  const fontSize = Math.round(markSize * 0.75);
  return (
    <View style={[styles.row, { gap: markSize * 0.15 }]} accessible accessibilityLabel="Ripe">
      <RipeMark size={markSize} variant={variant} />
      <Text
        style={[
          styles.word,
          {
            fontSize,
            letterSpacing: fontSize * -0.05, // React Native uses points, not "em"
            color: variant === "light" ? colors.plum : colors.cream,
          },
        ]}
      >
        ripe
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  word: { fontFamily: fonts.bold },
});
