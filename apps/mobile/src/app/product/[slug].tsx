import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { FollowButton } from "@/components/FollowButton";
import { MarketTimeline } from "@/components/MarketTimeline";
import { ErrorView, InlineNotice, LoadingView, RefreshErrorNotice } from "@/components/StatusViews";
import { SupplementDisclaimer } from "@/components/SupplementDisclaimer";
import { categoryLabel } from "@/domain/stages";
import { useFollows } from "@/hooks/FollowsProvider";
import { useProduct } from "@/hooks/useProduct";
import { colors, fonts, spacing } from "@/theme";

// Product detail screen. The file name [slug].tsx makes this a dynamic route:
// /product/solein → slug = "solein".
export default function ProductScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { product, loading, error, notFound, dataFrom, reload } = useProduct(slug);
  const { markSeen } = useFollows();

  // The user now sees the current stages → clears the "Updated" badge in My list.
  // Runs again after a pull-to-refresh, because that loads a new product object.
  useEffect(() => {
    if (product) markSeen(product);
  }, [product, markSeen]);

  if (loading && !product) return <LoadingView />;
  if (notFound) {
    // Retrying can't help: offer a way back instead (e.g. an old link or a removed product).
    return (
      <ErrorView
        message="This product doesn't exist (anymore)."
        onRetry={reload}
        action={{ label: "Back to products", onPress: () => router.replace("/") }}
      />
    );
  }
  // Only a full-screen error if there's nothing to show; otherwise keep the content (see below).
  if (!product) return <ErrorView message={error ?? "Something went wrong."} onRetry={reload} />;

  const isSupplement = product.category === "SUPPLEMENT_INGREDIENT";
  const meta = [categoryLabel(product.category), product.company].filter(Boolean).join(" · ");

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      // Pull down to reload the timeline
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.plum} />}
    >
      {/* Sets the header title from inside the screen, once we know the name. */}
      <Stack.Screen options={{ title: product.name }} />

      {/* A refresh failed, but we still have the earlier data: say so, keep showing it. */}
      <RefreshErrorNotice error={error} dataFrom={dataFrom} />

      <Text style={styles.meta}>{meta}</Text>
      <Text style={styles.description}>{product.shortDescription}</Text>

      <FollowButton product={product} />

      {isSupplement && <SupplementDisclaimer />}

      <View style={styles.markets}>
        {product.markets.length === 0 && (
          <InlineNotice text="No market information yet. Follow the product to hear when its first application is filed." />
        )}
        {product.markets.map((market) => (
          <MarketTimeline key={market.marketCode} market={market} category={product.category} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  meta: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.mutedText,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 23,
    color: colors.plum,
  },
  markets: {
    gap: spacing.lg,
  },
});
