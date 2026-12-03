import { router, Stack } from "expo-router";
import { useEffect } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { MarketFilterBar } from "@/components/MarketFilterBar";
import { ProductCard } from "@/components/ProductCard";
import { ErrorView, InlineNotice, LoadingView } from "@/components/StatusViews";
import { describeFilter } from "@/domain/marketFilter";
import { countRowsWithoutStatus, myListRows, productsWithoutSeenStages } from "@/domain/myListRows";
import { useFollows } from "@/hooks/FollowsProvider";
import { useProducts } from "@/hooks/useProducts";
import { useSavedMarketFilter } from "@/hooks/useSavedMarketFilter";
import { colors, fonts, spacing } from "@/theme";

// My list (route /my-list): every product this device follows, with its current stage
// in the chosen markets and an "Updated" badge when a stage changed since the user last looked.
export default function MyListScreen() {
  const { products, markets, loading, error, reload } = useProducts();
  const { records, ready, markSeen } = useFollows();
  const [filter, setFilter] = useSavedMarketFilter("ripe.myList.marketFilter.v1");

  // Follows from before My list existed: store today's stages, so "Updated" works from now on.
  useEffect(() => {
    for (const product of productsWithoutSeenStages(records, products)) markSeen(product);
  }, [records, products, markSeen]);

  if (!ready || (loading && products.length === 0)) return <LoadingView />;
  if (error && products.length === 0) return <ErrorView message={error} onRetry={reload} />;

  const rows = myListRows(records, products, filter);
  const withoutStatus = countRowsWithoutStatus(rows);

  return (
    <FlatList
      data={rows}
      keyExtractor={(row) => row.product.slug}
      renderItem={({ item }) => <ProductCard product={item.product} updated={item.updated} />}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      ListHeaderComponent={
        <>
          <Stack.Screen options={{ title: "My list" }} />
          {error && <InlineNotice tone="error" text={`Couldn't refresh: ${error}`} />}
          {rows.length > 0 && (
            <>
              <Text style={styles.intro}>
                Products you follow. “Updated” means a stage changed since you last opened the product.
              </Text>
              <MarketFilterBar markets={markets} value={filter} onChange={setFilter} />
            </>
          )}
        </>
      }
      ListEmptyComponent={<EmptyMyList />}
      ListFooterComponent={
        withoutStatus > 0 ? (
          <Text style={styles.footer}>
            {withoutStatus === 1 ? "1 product has" : `${withoutStatus} products have`} no status in{" "}
            {describeFilter(filter, markets)} yet.
          </Text>
        ) : undefined
      }
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.plum} />}
    />
  );
}

// Shown when nothing is followed yet (or everything followed was removed from Ripe).
function EmptyMyList() {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>Nothing here yet</Text>
      <Text style={styles.emptyText}>
        Tap ☆ Follow on a product, or Follow on its page. It appears here, and you can see when its status
        changes.
      </Text>
      <Pressable style={styles.emptyButton} onPress={() => router.navigate("/")} accessibilityRole="button">
        <Text style={styles.emptyButtonText}>Browse products</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    flexGrow: 1,
  },
  intro: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.mutedText,
    marginBottom: spacing.lg,
  },
  footer: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.mutedText,
    marginTop: spacing.lg,
  },
  empty: {
    alignItems: "flex-start",
    gap: spacing.md,
    paddingTop: spacing.xl,
  },
  emptyTitle: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.plum,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.mutedText,
  },
  emptyButton: {
    backgroundColor: colors.plum,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: 999,
    marginTop: spacing.sm,
  },
  emptyButtonText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.cream,
  },
});
