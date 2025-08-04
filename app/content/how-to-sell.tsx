import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { 
  Video, 
  Camera, 
  MessageSquare, 
  TrendingUp, 
  ChevronRight,
  Lightbulb
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "@/constants/colors";
import { useContent } from "@/providers/ContentProvider";
import GradientButton from "@/components/GradientButton";

export default function HowToSellDetailScreen() {
  const { currentContent, currentSubscription } = useContent();
  
  const isPremium = currentSubscription !== "free";

  if (!currentContent) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No content selected</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Selling Strategies</Text>
        <Text style={styles.headerSubtitle}>
          For: {currentContent.title}
        </Text>
      </LinearGradient>

      {!isPremium && (
        <View style={styles.upgradeContainer}>
          <Text style={styles.upgradeTitle}>Unlock Premium Features</Text>
          <Text style={styles.upgradeText}>
            Upgrade to access AI-generated video ideas, photo angles, content hooks, and more.
          </Text>
          <GradientButton
            title="Upgrade Now"
            onPress={() => {}}
            style={styles.upgradeButton}
          />
        </View>
      )}

      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Lightbulb size={20} color={colors.primary} />
          <Text style={styles.sectionTitle}>Content Ideas</Text>
        </View>
        
        <TouchableOpacity 
          style={[styles.card, !isPremium && styles.lockedCard]}
          disabled={!isPremium}
        >
          <View style={styles.cardIconContainer}>
            <Video size={24} color={colors.primary} />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Video Ideas</Text>
            <Text style={styles.cardDescription}>
              • Show product in use with real customers
              • Create a before/after demonstration
              • Film an unboxing experience
            </Text>
          </View>
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.card, !isPremium && styles.lockedCard]}
          disabled={!isPremium}
        >
          <View style={styles.cardIconContainer}>
            <Camera size={24} color={colors.primary} />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Photo Angles</Text>
            <Text style={styles.cardDescription}>
              • Close-up of product details
              • Lifestyle shot with natural lighting
              • Flat lay with complementary items
            </Text>
          </View>
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
      </View>

      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <MessageSquare size={20} color={colors.primary} />
          <Text style={styles.sectionTitle}>Messaging Strategy</Text>
        </View>
        
        <TouchableOpacity 
          style={[styles.card, !isPremium && styles.lockedCard]}
          disabled={!isPremium}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Key Selling Points</Text>
            <Text style={styles.cardDescription}>
              • Focus on unique features that solve problems
              • Highlight quality materials and craftsmanship
              • Emphasize time-saving or convenience benefits
            </Text>
          </View>
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.card, !isPremium && styles.lockedCard]}
          disabled={!isPremium}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Effective CTAs</Text>
            <Text style={styles.cardDescription}>
              • "Limited time offer - Shop now"
              • "See the difference for yourself"
              • "Join thousands of satisfied customers"
            </Text>
          </View>
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
      </View>

      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <TrendingUp size={20} color={colors.primary} />
          <Text style={styles.sectionTitle}>Platform Strategy</Text>
        </View>
        
        {currentContent.recommendedPlatforms.map((platform) => (
          <TouchableOpacity 
            key={platform}
            style={[styles.card, !isPremium && styles.lockedCard]}
            disabled={!isPremium}
          >
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{platform} Strategy</Text>
              <Text style={styles.cardDescription}>
                • Best posting times: 6-8pm weekdays
                • Use {platform}-specific features like {platform === "Instagram" ? "Reels" : platform === "TikTok" ? "Duets" : "Shorts"}
                • Engage with comments within first hour
              </Text>
            </View>
            {!isPremium && <View style={styles.lockedOverlay} />}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.tipContainer}>
        <Text style={styles.tipTitle}>Pro Tip</Text>
        <Text style={styles.tipText}>
          Based on your content analysis, focus on highlighting the product's {currentContent.strengths[0].toLowerCase()} while addressing the {currentContent.weaknesses[0].toLowerCase()}.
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
  sectionContainer: {
    margin: 16,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    marginLeft: 8,
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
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
  lockedCard: {
    opacity: 0.7,
  },
  cardIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(108, 92, 231, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  lockedOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    borderRadius: 12,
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