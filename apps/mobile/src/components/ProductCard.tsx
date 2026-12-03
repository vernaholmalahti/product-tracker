import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ProductSummary } from "@/domain/types";
import { categoryLabel } from "@/content/stages";
import { colors, fonts, spacing } from "@/theme";
import { FollowButton } from "./FollowButton";
import { StageChip } from "./StageChip";

type Props = {
  product: ProductSummary;
  updated?: boolean; // My list: a stage changed since the user last looked
};

// One product in the list: name, category, description and a chip per market.
// Tapping it opens /product/<slug>. `asChild` makes Link pass its navigation to the Pressable.
export function ProductCard({ product, updated = false }: Props) {
  const meta = [categoryLabel(product.category), product.company].filter(Boolean).join(" · ");
  return (
    <Link href={{ pathname: "/product/[slug]", params: { slug: product.slug } }} asChild>
    <Pressable style={styles.card} accessibilityRole="link">
      <View style={styles.header}>
        <View style={styles.title}>
          <Text style={styles.name}>{product.name}</Text>
          {updated && (
            <Text style={styles.updated} accessibilityLabel="Status updated since you last looked">
              Updated
            </Text>
          )}
        </View>
        <FollowButton product={product} compact />
      </View>
      <Text style={styles.meta}>{meta}</Text>
      <Text style={styles.description}>{product.shortDescription}</Text>
      <View style={styles.chips}>
        {product.markets.map((market) => (
          <StageChip
            key={market.marketCode}
            marketCode={market.marketCode}
            marketName={market.marketName}
            stage={market.currentStage}
            category={product.category}
          />
        ))}
      </View>
    </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  title: {
    flex: 1, // takes the space left of the Follow button; long names wrap
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  updated: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.plum,
    backgroundColor: colors.zest,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: "hidden", // rounds the background on iOS
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.plum,
  },
  meta: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.mutedText,
    marginTop: 2,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.plum,
    marginTop: spacing.sm,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap", // chips continue on the next line when there's no room
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
