import { Link } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { useFollows } from "@/follows/FollowsProvider";
import { colors, fonts, spacing } from "@/theme";

// "★ My list" in the top-right corner of the header – the way to reach My list from any screen.
// Shows how many products are followed, e.g. "★ My list 3".
export function MyListHeaderLink() {
  const { records } = useFollows();
  const count = records.length;
  return (
    <Link href="/my-list" asChild>
      <Pressable
        style={styles.link}
        hitSlop={8}
        accessibilityRole="link"
        accessibilityLabel={count > 0 ? `My list, ${count} followed` : "My list"}
      >
        <Text style={styles.text}>★ My list{count > 0 ? ` ${count}` : ""}</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  link: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.plum,
  },
});
