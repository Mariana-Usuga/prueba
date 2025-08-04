import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { ContentProvider } from "@/providers/ContentProvider";
import { AuthProvider } from "@/providers/AuthProvider";
import colors from "@/constants/colors";
import { trpc, trpcClient } from "@/lib/trpc";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <>
      <StatusBar style="light" backgroundColor={colors.background} />
      <Stack 
        screenOptions={{ 
          headerBackTitle: "Back",
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTitleStyle: {
            color: colors.text,
            fontWeight: "700",
          },
          headerTintColor: colors.primary,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth/login" options={{ headerShown: false }} />
        <Stack.Screen name="auth/signup" options={{ headerShown: false }} />
        <Stack.Screen 
          name="content/results" 
          options={{ 
            title: "AI Analysis Results", 
            headerShown: true,
            presentation: "modal",
          }} 
        />
        <Stack.Screen 
          name="content/how-to-sell" 
          options={{ 
            title: "Sales Strategy", 
            headerShown: true,
            presentation: "modal",
          }} 
        />
        <Stack.Screen 
          name="content/repurpose" 
          options={{ 
            title: "Repurpose Content", 
            headerShown: true,
            presentation: "modal",
          }} 
        />
        <Stack.Screen 
          name="content/ab-test" 
          options={{ 
            title: "A/B Test Creator", 
            headerShown: true,
            presentation: "modal",
          }} 
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ContentProvider>
            <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
              <RootLayoutNav />
            </GestureHandlerRootView>
          </ContentProvider>
        </AuthProvider>
      </QueryClientProvider>
    </trpc.Provider>
  );
}