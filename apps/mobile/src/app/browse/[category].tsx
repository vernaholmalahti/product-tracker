import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { RefreshControl, SectionList, StyleSheet, Text, View } from "react-native";
import { MarketFilterBar } from "@/components/MarketFilterBar";
import { ProductCard } from "@/components/ProductCard";
import { ErrorView, InlineNotice, LoadingView } from "@/components/StatusViews";
import { findBrowseCategory, productsInCategory } from "@/content/categories";
import { groupByIngredientType } from "@/content/ingredientTypes";
import { ALL_MARKETS, describeFilter, filterProducts, type MarketFilter } from "@/content/marketFilter";
import { useProducts } from "@/hooks/useProducts";
import { colors, fonts, spacing } from "@/theme";

// Product list for one category (route /browse/novel-foods or /browse/supplements),
// with a market filter.
export default function BrowseScreen() {
  const { category: slug } = useLocalSearchParams<{ category: string }>();
  const browseCategory = findBrowseCategory(slug);
  const { products, markets, loading, error, reload } = useProducts();
  const [filter, setFilter] = useState<MarketFilter>(ALL_MARKETS);

  // Unknown URL like /browse/xyz
  if (!browseCategory) return <ErrorView message={`Unknown category "${slug}".`} onRetry={reload} />;

  const visibleProducts = filterProducts(productsInCategory(products, browseCategory.category), filter);
  const groups = groupByIngredientType(visibleProducts); // e.g. "NAD+ precursors": [NMN, NR]

  // First load: nothing to show yet.
  if (loading && products.length === 0) return <LoadingView />;

  // Server unreachable or error, and no older data to show.
  if (error && products.length === 0) return <ErrorView message={error} onRetry={reload} />;

  // SectionList = FlatList with groups: each section gets a heading, and like FlatList
  // it only draws the rows that are on screen, so it stays fast with many products.
  return (
    <SectionList
      sections={groups}
      keyExtractor={(product) => product.slug}
      renderItem={({ item }) => <ProductCard product={item} />}
      renderSectionHeader={({ section }) => <Text style={styles.groupTitle}>{section.title}</Text>}
      stickySectionHeadersEnabled={false} // headings scroll away with their products
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      SectionSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      ListHeaderComponent={
        <>
          <Stack.Screen options={{ title: browseCategory.title }} />
          {/* A pull-to-refresh failed, but the earlier list is still shown – say so. */}
          {error && <InlineNotice tone="error" text={`Couldn't refresh: ${error}`} />}
          <Text style={styles.intro}>{browseCategory.description}</Text>
          <MarketFilterBar markets={markets} value={filter} onChange={setFilter} />
        </>
      }
      ListEmptyComponent={
        <Text style={styles.intro}>No products tracked in {describeFilter(filter, markets)} yet.</Text>
      }
      // Pull down to refresh
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.plum} />}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
  },
  intro: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.mutedText,
    marginBottom: spacing.lg,
  },
  groupTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.mutedText,
    marginTop: spacing.md,
  },
});
