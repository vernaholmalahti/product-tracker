import {
  Outfit_400Regular,
  Outfit_600SemiBold,
  Outfit_700Bold,
  useFonts,
} from "@expo-google-fonts/outfit";
import { Stack } from "expo-router";
import { RipeWordmark } from "@/components/RipeWordmark";
import { useNotificationTaps } from "@/hooks/useNotificationTaps";
import { useRegisterDevice } from "@/hooks/useRegisterDevice";
import { colors, fonts } from "@/theme";

// Root layout: wraps every screen in src/app/.
// A Stack navigator shows one screen at a time with a header and a back button,
// e.g. product list → product detail (Phase 2).
export default function RootLayout() {
  // Hooks must run on every render in the same order, so they go before any early return.
  useRegisterDevice();
  useNotificationTaps();

  // Load the brand font before drawing anything, so text doesn't jump
  // from the system font to Outfit after a moment.
  // If loading fails (fontError), carry on with the system font rather than staying blank forever.
  const [fontsLoaded, fontError] = useFonts({ Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold });
  if (!fontsLoaded && !fontError) {
    return null; // the splash screen stays visible meanwhile
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.cream },
        headerTintColor: colors.plum, // back button + title colour
        headerTitleStyle: { fontFamily: fonts.bold },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.cream },
      }}
    >
      {/* title is still used for the browser tab and the back button on other screens. */}
      <Stack.Screen name="index" options={{ title: "Ripe", headerTitle: () => <RipeWordmark markSize={30} /> }} />
    </Stack>
  );
}
