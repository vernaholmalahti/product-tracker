import { ActivityIndicator, type GestureResponderEvent, Pressable, StyleSheet, Text, View } from "react-native";
import type { ProductStages } from "@/follows/followRecords";
import { useFollow } from "@/hooks/useFollow";
import { colors, fonts, spacing } from "@/theme";

type Props = {
  product: ProductStages; // the stages are saved when following, for the "Updated" badge
  compact?: boolean; // small ☆/★ button for product cards; default = big button with explanation
};

// Follow / Following toggle for a product, with a short explanation underneath.
export function FollowButton({ product, compact = false }: Props) {
  const { following, busy, error, toggle } = useFollow(product);

  if (compact) {
    // On a card the whole card is a link. Stop the tap here so it only follows,
    // and doesn't also open the product (preventDefault matters in the web version).
    const onPress = (event: GestureResponderEvent) => {
      event.stopPropagation();
      event.preventDefault();
      void toggle();
    };
    return (
      <Pressable
        onPress={onPress}
        disabled={busy}
        hitSlop={8} // easier to hit with a finger
        accessibilityRole="button"
        accessibilityLabel={following ? "Unfollow" : "Follow"}
        accessibilityState={{ selected: following, busy }}
        style={[styles.compact, following ? styles.compactFollowing : styles.compactFollow]}
      >
        <Text style={[styles.compactText, { color: following ? colors.cream : colors.plum }]}>
          {following ? "★ Following" : "☆ Follow"}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      <Pressable
        onPress={toggle}
        disabled={busy}
        accessibilityRole="button"
        accessibilityState={{ selected: following, busy }}
        style={[styles.button, following ? styles.buttonFollowing : styles.buttonFollow]}
      >
        {busy ? (
          <ActivityIndicator color={following ? colors.plum : colors.cream} />
        ) : (
          <Text style={[styles.text, following ? styles.textFollowing : styles.textFollow]}>
            {following ? "Following ✓" : "Follow"}
          </Text>
        )}
      </Pressable>
      <Text style={styles.hint}>
        {following
          ? "You'll get a notification when the status changes."
          : "Get a notification when the status changes in any market."}
      </Text>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  button: {
    alignSelf: "flex-start", // as wide as its text, not the full screen
    minWidth: 140,
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: 999,
    borderWidth: 2,
  },
  buttonFollow: {
    backgroundColor: colors.plum, // BRANDING.md: Plum for primary buttons
    borderColor: colors.plum,
  },
  buttonFollowing: {
    backgroundColor: colors.card,
    borderColor: colors.plum,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
  },
  textFollow: {
    color: colors.cream,
  },
  textFollowing: {
    color: colors.plum,
  },
  compact: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.plum,
  },
  compactFollow: {
    backgroundColor: colors.card,
  },
  compactFollowing: {
    backgroundColor: colors.plum, // filled = followed, clearly different from "☆ Follow"
  },
  compactText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.mutedText,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.ripe,
  },
});
