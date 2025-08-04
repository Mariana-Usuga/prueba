import React, { useEffect } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import colors from "@/constants/colors";

interface ViralScoreBarProps {
  score: number;
  blurred?: boolean;
}

export default function ViralScoreBar({ score, blurred = false }: ViralScoreBarProps) {
  const animatedWidth = new Animated.Value(0);

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: score,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [score]);

  const getScoreColor = () => {
    if (score >= 70) return colors.viralScoreHigh;
    if (score >= 40) return colors.viralScoreMedium;
    return colors.viralScoreLow;
  };

  const getScoreLabel = () => {
    if (score >= 80) return "Super Viral";
    if (score >= 60) return "Strong";
    if (score >= 40) return "Good";
    if (score >= 20) return "Average";
    return "Weak";
  };

  return (
    <View style={styles.container} testID="viral-score-bar">
      <View style={styles.labelContainer}>
        <Text style={styles.label}>Viral Score</Text>
        <Text style={[styles.score, { color: getScoreColor() }]}>
          {blurred ? "Upgrade to view" : `${score}/100 (${getScoreLabel()})`}
        </Text>
      </View>
      <View style={styles.barContainer}>
        <Animated.View
          style={[
            styles.bar,
            {
              width: blurred ? "100%" : animatedWidth.interpolate({
                inputRange: [0, 100],
                outputRange: ["0%", "100%"],
              }),
              backgroundColor: blurred ? "#CCCCCC" : getScoreColor(),
              opacity: blurred ? 0.5 : 1,
            },
          ]}
        />
      </View>
      {blurred && (
        <View style={styles.blurOverlay}>
          <Text style={styles.blurText}>Upgrade to see your viral score</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    width: "100%",
  },
  labelContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  score: {
    fontSize: 16,
    fontWeight: "bold",
  },
  barContainer: {
    height: 12,
    backgroundColor: "#E2E8F0",
    borderRadius: 6,
    overflow: "hidden",
  },
  bar: {
    height: "100%",
    borderRadius: 6,
  },
  blurOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  blurText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: "bold",
  },
});