import "react-native-gesture-handler";
import "react-native-reanimated";
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Stack, router, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Manrope_600SemiBold } from "@expo-google-fonts/manrope/600SemiBold";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StoreProvider, useStore } from "../src/state/store";
import { Button, Card, Loading, Screen, T, useTheme } from "../src/ui";

function Navigation() {
  const { progress, ready, error, recovery, retry, dispatch } = useStore();
  const c = useTheme();
  const path = usePathname();
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    if (ready && !progress.onboarded && path !== "/onboarding")
      router.replace("/onboarding");
  }, [ready, progress.onboarded, path]);
  if (recovery)
    return (
      <Screen>
        <T variant="title">Збережені дані потребують уваги</T>
        <T>{error}</T>
        <T variant="small">
          Поточний запис залишився у сховищі. Скидання видалить локальний
          прогрес прототипу.
        </T>
        <Button
          title={
            confirmReset
              ? "Підтвердити видалення прогресу"
              : "Скинути локальні дані"
          }
          variant="secondary"
          onPress={() =>
            confirmReset ? dispatch({ type: "reset" }) : setConfirmReset(true)
          }
        />
      </Screen>
    );
  if (!ready) return <Loading />;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c.isDark ? "light" : "dark"} />
      {error && (
        <Card style={{ margin: 12 }}>
          <T variant="small" accessibilityRole="alert">
            {error}
          </T>
          <Button title="Повторити збереження" onPress={retry} />
        </Card>
      )}
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.bg },
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="learn" />
      </Stack>
    </View>
  );
}
export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });
  return (
    <SafeAreaProvider>
      <StoreProvider>
        {loaded || error ? <Navigation /> : <Loading />}
      </StoreProvider>
    </SafeAreaProvider>
  );
}
