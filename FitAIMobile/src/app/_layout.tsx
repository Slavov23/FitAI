
import { useEffect, useState } from "react";
import {
  Stack,
  useRouter,
  useRootNavigationState,
} from "expo-router";
import {
  View,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { getCurrentUser } from "../services/api";
import { deleteToken } from "../services/auth";
import { Colors } from "@/constants/theme";

const colors = Colors.dark;

export default function RootLayout() {
  const router = useRouter();
  const navigationState = useRootNavigationState();

  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    if (!navigationState?.key) return;

    let mounted = true;

    async function checkAuth() {
      try {
        await getCurrentUser();

        if (mounted) {
          router.replace("/(tabs)");
        }
      } catch {
        await deleteToken();

        if (mounted) {
          router.replace("/login");
        }
      } finally {
        if (mounted) {
          setCheckingAuth(false);
        }
      }
    }

    checkAuth();

    return () => {
      mounted = false;
    };
  }, [navigationState?.key]);

  return (
    <View style={styles.container}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="exercise/[id]" />
      </Stack>

      {checkingAuth && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
});
