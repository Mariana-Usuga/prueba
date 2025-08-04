import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { Instagram, Youtube, Facebook, Linkedin } from "lucide-react-native";
import colors from "@/constants/colors";
import { useContent } from "@/providers/ContentProvider";
import EmptyState from "@/components/EmptyState";
import GradientButton from "@/components/GradientButton";
import ContentCard from "@/components/ContentCard";

export default function RepurposeScreen() {
  const { contentItems, currentSubscription } = useContent();
  
  const isPremium = currentSubscription === "pro";

  if (contentItems.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState 
          title="No Content to Repurpose" 
          message="Upload content first to use the repurposing tool" 
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Repurpose Content</Text>
        <Text style={styles.headerSubtitle}>
          Convert content for different platforms
        </Text>
      </View>

      {!isPremium && (
        <View style={styles.upgradeContainer}>
          <Text style={styles.upgradeTitle}>Unlock Repurposing Tools</Text>
          <Text style={styles.upgradeText}>
            Upgrade to Pro+ to automatically convert your content for different platforms with AI.
          </Text>
          <GradientButton
            title="Upgrade to Pro+"
            onPress={() => {}}
            style={styles.upgradeButton}
          />
        </View>
      )}

      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Select Content to Repurpose</Text>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.contentScroll}
        >
          {contentItems.slice(0, 5).map((item) => (
            <View 
              key={item.id} 
              style={[styles.contentItem, !isPremium && styles.lockedItem]}
            >
              <ContentCard content={item} compact />
              {!isPremium && <View style={styles.lockedOverlay} />}
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.platformsContainer}>
        <Text style={styles.sectionTitle}>Target Platforms</Text>
        
        <View style={styles.platformsGrid}>
          <TouchableOpacity 
            style={[styles.platformCard, !isPremium && styles.lockedItem]}
            disabled={!isPremium}
          >
            <Instagram size={32} color={colors.primary} />
            <Text style={styles.platformName}>Instagram</Text>
            <Text style={styles.platformDescription}>
              Optimize for feed, stories, and reels
            </Text>
            {!isPremium && <View style={styles.lockedOverlay} />}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.platformCard, !isPremium && styles.lockedItem]}
            disabled={!isPremium}
          >
            <Youtube size={32} color={colors.primary} />
            <Text style={styles.platformName}>YouTube</Text>
            <Text style={styles.platformDescription}>
              Format for Shorts and regular videos
            </Text>
            {!isPremium && <View style={styles.lockedOverlay} />}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.platformCard, !isPremium && styles.lockedItem]}
            disabled={!isPremium}
          >
            <Facebook size={32} color={colors.primary} />
            <Text style={styles.platformName}>Facebook</Text>
            <Text style={styles.platformDescription}>
              Adapt for feed, stories, and marketplace
            </Text>
            {!isPremium && <View style={styles.lockedOverlay} />}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.platformCard, !isPremium && styles.lockedItem]}
            disabled={!isPremium}
          >
            <Linkedin size={32} color={colors.primary} />
            <Text style={styles.platformName}>LinkedIn</Text>
            <Text style={styles.platformDescription}>
              Professional tone for business audience
            </Text>
            {!isPremium && <View style={styles.lockedOverlay} />}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.featuresContainer}>
        <Text style={styles.sectionTitle}>Repurposing Features</Text>
        
        <View style={styles.featureItem}>
          <Text style={styles.featureTitle}>Caption Rewrites</Text>
          <Text style={styles.featureDescription}>
            AI automatically rewrites captions to match each platform's style and audience
          </Text>
        </View>
        
        <View style={styles.featureItem}>
          <Text style={styles.featureTitle}>Format Adaptation</Text>
          <Text style={styles.featureDescription}>
            Suggestions for cropping, editing, and formatting content for each platform
          </Text>
        </View>
        
        <View style={styles.featureItem}>
          <Text style={styles.featureTitle}>Tone Adjustment</Text>
          <Text style={styles.featureDescription}>
            Modify content tone from casual to professional based on the platform
          </Text>
        </View>
        
        <View style={styles.featureItem}>
          <Text style={styles.featureTitle}>Hashtag Generation</Text>
          <Text style={styles.featureDescription}>
            Platform-specific hashtag sets to maximize reach and engagement
          </Text>
        </View>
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
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 12,
  },
  contentScroll: {
    paddingRight: 16,
  },
  contentItem: {
    width: 250,
    marginRight: 12,
  },
  lockedItem: {
    opacity: 0.7,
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
  platformsContainer: {
    margin: 16,
  },
  platformsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  platformCard: {
    width: "48%",
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  platformName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginTop: 8,
    marginBottom: 4,
  },
  platformDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
  },
  featuresContainer: {
    margin: 16,
    marginBottom: 30,
  },
  featureItem: {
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
  featureTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});