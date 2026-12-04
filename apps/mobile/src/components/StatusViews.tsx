import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { formatSavedAt } from "@/domain/dates";
import { colors, fonts, spacing } from "@/theme";

// Full-screen loading spinner, used while a screen loads its first data.
export function LoadingView() {
  return (
    <View style={styles.centered}>
      <ActivityIndicator color={colors.plum} />
    </View>
  );
}

type ErrorViewProps = {
  message: string;
  onRetry: () => void;
  // Use a different button when retrying can't help (e.g. a product that doesn't exist).
  action?: { label: string; onPress: () => void };
};

// Full-screen error message with one button: "Try again" by default.
export function ErrorView({ message, onRetry, action }: ErrorViewProps) {
  return (
    <View style={styles.centered}>
      <Text style={styles.errorText}>{message}</Text>
      <Pressable style={styles.button} onPress={action?.onPress ?? onRetry} accessibilityRole="button">
        <Text style={styles.buttonText}>{action?.label ?? "Try again"}</Text>
      </Pressable>
    </View>
  );
}

// Small message inside a screen that still shows content, e.g. "Couldn't refresh"
// above a list that loaded earlier, or "No events yet" in an empty timeline.
export function InlineNotice({ text, tone = "info" }: { text: string; tone?: "info" | "error" }) {
  return (
    <Text style={[styles.notice, tone === "error" && styles.noticeError]} accessibilityLiveRegion="polite">
      {text}
    </Text>
  );
}

// Above content that is still shown after a refresh failed – e.g. the Mac running the
// server is asleep. dataFrom = when the shown data came from the server.
export function RefreshErrorNotice({ error, dataFrom }: { error: string | null; dataFrom: string | null }) {
  if (!error) return null;
  const text = dataFrom
    ? `Can't reach Ripe's server – showing data from ${formatSavedAt(dataFrom)}.`
    : `Couldn't refresh: ${error}`;
  return <InlineNotice tone="error" text={text} />;
}

const styles = StyleSheet.create({
  notice: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedText,
  },
  noticeError: {
    color: colors.plum,
    backgroundColor: colors.card,
    borderLeftWidth: 4,
    borderLeftColor: colors.ripe,
    padding: spacing.sm,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.lg,
  },
  errorText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.plum,
    textAlign: "center",
  },
  button: {
    backgroundColor: colors.plum,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: 999,
  },
  buttonText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.cream,
  },
});
