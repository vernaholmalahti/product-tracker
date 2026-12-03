import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, spacing } from "@/theme";

// Shown for any address that has no screen, e.g. /xyz or an old link.
// The "+" in the file name tells Expo Router this is a special route, not a normal page.
export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Not found" }} />
      <Text style={styles.title}>This page doesn’t exist.</Text>
      <Link href="/" style={styles.link}>
        Go to the start page
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.lg },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.plum, textAlign: "center" },
  link: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.plum, textDecorationLine: "underline" },
});
