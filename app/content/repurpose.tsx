import React, { useState } from "react";
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  Image 
} from "react-native";
import { 
  Instagram, 
  Youtube, 
  Facebook, 
  Linkedin,
  Copy,
  Check
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "@/constants/colors";
import { useContent } from "@/providers/ContentProvider";
import GradientButton from "@/components/GradientButton";
import { Platform } from "@/types/content";

export default function RepurposeDetailScreen() {
  const { currentContent, currentSubscription } = useContent();
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>("Instagram");
  const [copied, setCopied] = useState<Record<string, boolean>>({});
  
  const isPremium = currentSubscription === "pro";

  if (!currentContent) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No content selected</Text>
      </View>
    );
  }

  const handleCopy = (key: string) => {
    setCopied({ ...copied, [key]: true });
    setTimeout(() => {
      setCopied({ ...copied, [key]: false });
    }, 2000);
  };

  const platforms: Platform[] = ["Instagram", "TikTok", "YouTube Shorts", "Facebook", "LinkedIn"];

  const getPlatformIcon = (platform: Platform) => {
    switch (platform) {
      case "Instagram":
        return <Instagram size={24} color={selectedPlatform === platform ? "#FFFFFF" : colors.text} />;
      case "YouTube Shorts":
        return <Youtube size={24} color={selectedPlatform === platform ? "#FFFFFF" : colors.text} />;
      case "Facebook":
        return <Facebook size={24} color={selectedPlatform === platform ? "#FFFFFF" : colors.text} />;
      case "LinkedIn":
        return <Linkedin size={24} color={selectedPlatform === platform ? "#FFFFFF" : colors.text} />;
      default:
        return <Instagram size={24} color={selectedPlatform === platform ? "#FFFFFF" : colors.text} />;
    }
  };

  const getPlatformCaption = (platform: Platform) => {
    switch (platform) {
      case "Instagram":
        return "✨ Check out our latest product! Perfect for your everyday needs. Double tap if you love it! #instadaily";
      case "TikTok":
        return "This product changed my life! 😱 #tiktokmadememakeme #fyp #viral";
      case "YouTube Shorts":
        return "The BEST product you haven't tried yet! (Link in bio) #shorts #youtubeshorts";
      case "Facebook":
        return "We're excited to introduce our newest product! Tag a friend who needs this in their life. 🔥";
      case "LinkedIn":
        return "Proud to announce our latest innovation that's transforming the industry. #innovation #business";
      default:
        return "";
    }
  };

  const getPlatformHashtags = (platform: Platform) => {
    switch (platform) {
      case "Instagram":
        return ["#instadaily", "#photooftheday", "#instagood", "#productphotography"];
      case "TikTok":
        return ["#tiktokmadememakeme", "#fyp", "#viral", "#trending"];
      case "YouTube Shorts":
        return ["#shorts", "#youtubeshorts", "#trending", "#newproduct"];
      case "Facebook":
        return ["#newproduct", "#shopnow", "#smallbusiness"];
      case "LinkedIn":
        return ["#innovation", "#business", "#entrepreneurship", "#productlaunch"];
      default:
        return [];
    }
  };

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Repurpose Content</Text>
        <Text style={styles.headerSubtitle}>
          For: {currentContent.title}
        </Text>
      </LinearGradient>

      {!isPremium && (
        <View style={styles.upgradeContainer}>
          <Text style={styles.upgradeTitle}>Unlock Repurposing Tools</Text>
          <Text style={styles.upgradeText}>
            Upgrade to Pro+ to access platform-specific content adaptations.
          </Text>
          <GradientButton
            title="Upgrade to Pro+"
            onPress={() => {}}
            style={styles.upgradeButton}
          />
        </View>
      )}

      <View style={styles.contentPreview}>
        <Image 
          source={{ uri: currentContent.imageUri }} 
          style={styles.contentImage} 
        />
      </View>

      <View style={styles.platformSelector}>
        <Text style={styles.sectionTitle}>Select Platform</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.platformScroll}
        >
          {platforms.map((platform) => (
            <TouchableOpacity
              key={platform}
              style={[
                styles.platformButton,
                selectedPlatform === platform && styles.selectedPlatform,
                !isPremium && styles.disabledPlatform,
              ]}
              onPress={() => isPremium && setSelectedPlatform(platform)}
              disabled={!isPremium}
            >
              {getPlatformIcon(platform)}
              <Text 
                style={[
                  styles.platformButtonText,
                  selectedPlatform === platform && styles.selectedPlatformText,
                ]}
              >
                {platform}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={[styles.adaptationContainer, !isPremium && styles.blurredContainer]}>
        <Text style={styles.sectionTitle}>Platform Adaptation</Text>
        
        <View style={styles.adaptationCard}>
          <View style={styles.adaptationHeader}>
            <Text style={styles.adaptationTitle}>Caption</Text>
            <TouchableOpacity 
              style={styles.copyButton}
              onPress={() => isPremium && handleCopy("caption")}
              disabled={!isPremium}
            >
              {copied["caption"] ? (
                <Check size={18} color={colors.success} />
              ) : (
                <Copy size={18} color={colors.primary} />
              )}
            </TouchableOpacity>
          </View>
          <Text style={styles.adaptationText}>
            {getPlatformCaption(selectedPlatform)}
          </Text>
        </View>
        
        <View style={styles.adaptationCard}>
          <View style={styles.adaptationHeader}>
            <Text style={styles.adaptationTitle}>Hashtags</Text>
            <TouchableOpacity 
              style={styles.copyButton}
              onPress={() => isPremium && handleCopy("hashtags")}
              disabled={!isPremium}
            >
              {copied["hashtags"] ? (
                <Check size={18} color={colors.success} />
              ) : (
                <Copy size={18} color={colors.primary} />
              )}
            </TouchableOpacity>
          </View>
          <View style={styles.hashtagContainer}>
            {getPlatformHashtags(selectedPlatform).map((tag) => (
              <View key={tag} style={styles.hashtagBadge}>
                <Text style={styles.hashtagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
        
        <View style={styles.adaptationCard}>
          <Text style={styles.adaptationTitle}>Format Recommendations</Text>
          <View style={styles.formatItem}>
            <View style={styles.bulletPoint} />
            <Text style={styles.formatText}>
              {selectedPlatform === "Instagram" 
                ? "Square format (1:1) for feed, 9:16 for stories/reels" 
                : selectedPlatform === "TikTok" 
                ? "Vertical format (9:16) with text overlay"
                : selectedPlatform === "YouTube Shorts"
                ? "Vertical format (9:16) with clear intro hook"
                : selectedPlatform === "Facebook"
                ? "Square format (1:1) for feed, landscape (16:9) for video"
                : "Professional landscape format (16:9) with minimal text"}
            </Text>
          </View>
          <View style={styles.formatItem}>
            <View style={styles.bulletPoint} />
            <Text style={styles.formatText}>
              {selectedPlatform === "Instagram" 
                ? "Use bright, vibrant colors that pop in the feed" 
                : selectedPlatform === "TikTok" 
                ? "Fast-paced editing with trending sounds"
                : selectedPlatform === "YouTube Shorts"
                ? "Include clear CTA to subscribe at the end"
                : selectedPlatform === "Facebook"
                ? "Include a question to encourage comments"
                : "Professional tone with data points and benefits"}
            </Text>
          </View>
          <View style={styles.formatItem}>
            <View style={styles.bulletPoint} />
            <Text style={styles.formatText}>
              {selectedPlatform === "Instagram" 
                ? "Add product tags for shoppable posts" 
                : selectedPlatform === "TikTok" 
                ? "Include on-screen captions for accessibility"
                : selectedPlatform === "YouTube Shorts"
                ? "Add end screen with link to full video"
                : selectedPlatform === "Facebook"
                ? "Include a link to your shop in the first comment"
                : "Include industry statistics to build credibility"}
            </Text>
          </View>
        </View>
        
        {!isPremium && (
          <View style={styles.upgradeOverlay}>
            <Text style={styles.upgradeOverlayText}>
              Upgrade to Pro+ to unlock
            </Text>
          </View>
        )}
      </View>

      <View style={styles.tipContainer}>
        <Text style={styles.tipTitle}>Platform Insights</Text>
        <Text style={styles.tipText}>
          {selectedPlatform === "Instagram" 
            ? "Instagram users respond best to aesthetically pleasing visuals with consistent brand style." 
            : selectedPlatform === "TikTok" 
            ? "TikTok rewards authentic, entertaining content that hooks viewers in the first 3 seconds."
            : selectedPlatform === "YouTube Shorts"
            ? "YouTube Shorts viewers prefer educational content with clear value propositions."
            : selectedPlatform === "Facebook"
            ? "Facebook users engage more with content that tells a story or sparks conversation."
            : "LinkedIn audience values professional insights and industry expertise."}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 30,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
  },
  errorText: {
    fontSize: 16,
    color: colors.danger,
    textAlign: "center",
    marginTop: 20,
  },
  upgradeContainer: {
    margin: 16,
    padding: 20,
    backgroundColor: colors.card,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  upgradeTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },
  upgradeText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  upgradeButton: {
    alignSelf: "center",
  },
  contentPreview: {
    margin: 16,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  contentImage: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  platformSelector: {
    margin: 16,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 12,
  },
  platformScroll: {
    paddingRight: 16,
  },
  platformButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    minWidth: 120,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  selectedPlatform: {
    backgroundColor: colors.primary,
  },
  disabledPlatform: {
    opacity: 0.7,
  },
  platformButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
    marginLeft: 8,
  },
  selectedPlatformText: {
    color: "#FFFFFF",
  },
  adaptationContainer: {
    margin: 16,
    marginTop: 0,
    position: "relative",
  },
  blurredContainer: {
    opacity: 0.7,
  },
  adaptationCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  adaptationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  adaptationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },
  adaptationText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  copyButton: {
    padding: 4,
  },
  hashtagContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  hashtagBadge: {
    backgroundColor: "rgba(0, 184, 148, 0.1)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  hashtagText: {
    fontSize: 12,
    color: colors.success,
  },
  formatItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  bulletPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 6,
    marginRight: 8,
  },
  formatText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  upgradeOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  upgradeOverlayText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.primary,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tipContainer: {
    margin: 16,
    padding: 16,
    backgroundColor: "rgba(108, 92, 231, 0.1)",
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    marginBottom: 30,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  tipText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});