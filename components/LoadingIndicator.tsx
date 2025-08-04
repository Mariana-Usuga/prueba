import React from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import colors from "@/constants/colors";

interface LoadingIndicatorProps {
  message?: string;
}

export default function LoadingIndicator({
  message = "Analyzing your content with AI...",
}: LoadingIndicatorProps) {
  return (
    <View style={styles.container} testID="loading-indicator">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  message: {
    marginTop: 20,
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
  },
});