import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Calendar, TrendingUp } from "lucide-react-native";
import { ContentAnalysis } from "@/types/content";
import colors from "@/constants/colors";
import ViralScoreBar from "./ViralScoreBar";
import { useContent } from "@/providers/ContentProvider";

interface ContentCardProps {
  content: ContentAnalysis;
  compact?: boolean;
}

export default function ContentCard({ content, compact = false }: ContentCardProps) {
  const router = useRouter();
  const { setCurrentContent, currentSubscription } = useContent();
  
  const handlePress = () => {
    setCurrentContent(content);
    router.push("/content/results");
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  if (compact) {
    return (
      <TouchableOpacity 
        style={styles.compactContainer} 
        onPress={handlePress}
        testID="content-card"
      >
        <Image source={{ uri: content.imageUri }} style={styles.compactImage} />
        <View style={styles.compactInfo}>
          <Text style={styles.compactTitle} numberOfLines={1}>
            {content.title}
          </Text>
          <Text style={styles.compactDate}>
            {formatDate(content.createdAt)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={handlePress}
      testID="content-card"
    >
      <Image source={{ uri: content.imageUri }} style={styles.image} />
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {content.title}
        </Text>
        
        <ViralScoreBar 
          score={content.viralScore} 
          blurred={currentSubscription === "free"}
        />
        
        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Calendar size={16} color={colors.textSecondary} />
            <Text style={styles.metaText}>
              {formatDate(content.createdAt)}
            </Text>
          </View>
          
          <View style={styles.metaItem}>
            <TrendingUp size={16} color={colors.textSecondary} />
            <Text style={styles.metaText}>
              {content.recommendedPlatforms[0] || "All platforms"}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  infoContainer: {
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    color: colors.text,
    lineHeight: 24,
  },
  metaContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.backgroundSecondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  metaText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  compactContainer: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  compactImage: {
    width: 70,
    height: 70,
    resizeMode: "cover",
  },
  compactInfo: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
  },
  compactTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 20,
  },
  compactDate: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSecondary,
    marginTop: 6,
  },
});