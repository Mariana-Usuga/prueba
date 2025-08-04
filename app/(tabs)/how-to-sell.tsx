import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { 
  Video, 
  Camera, 
  MessageSquare, 
  TrendingUp, 
  ChevronRight 
} from "lucide-react-native";
import colors from "@/constants/colors";
import { useContent } from "@/providers/ContentProvider";
import EmptyState from "@/components/EmptyState";
import GradientButton from "@/components/GradientButton";

export default function HowToSellScreen() {
  const router = useRouter();
  const { contentItems, currentSubscription } = useContent();
  
  const isPremium = currentSubscription !== "free";

  if (contentItems.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState 
          title="No Content to Analyze" 
          message="Upload your first product to get AI-powered selling strategies" 
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>How to Sell</Text>
        <Text style={styles.headerSubtitle}>
          AI-powered strategies to boost your sales
        </Text>
      </View>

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
        <Text style={styles.sectionTitle}>Content Ideas</Text>
        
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
              AI-generated video concepts to showcase your products
            </Text>
          </View>
          <ChevronRight size={20} color={colors.textSecondary} />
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
              Best angles and compositions for your product photos
            </Text>
          </View>
          <ChevronRight size={20} color={colors.textSecondary} />
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
      </View>

      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Conversion Strategies</Text>
        
        <TouchableOpacity 
          style={[styles.card, !isPremium && styles.lockedCard]}
          disabled={!isPremium}
        >
          <View style={styles.cardIconContainer}>
            <MessageSquare size={24} color={colors.primary} />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Effective CTAs</Text>
            <Text style={styles.cardDescription}>
              Call-to-action phrases that drive conversions
            </Text>
          </View>
          <ChevronRight size={20} color={colors.textSecondary} />
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.card, !isPremium && styles.lockedCard]}
          disabled={!isPremium}
        >
          <View style={styles.cardIconContainer}>
            <TrendingUp size={24} color={colors.primary} />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Content Formats</Text>
            <Text style={styles.cardDescription}>
              Best performing content types for your products
            </Text>
          </View>
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
        
        <GradientButton
          title="Repurpose This"
          onPress={() => router.push('/repurpose')}
          style={styles.repurposeButton}
        />
      </View>

      <View style={styles.tipContainer}>
        <Text style={styles.tipTitle}>Pro Tip</Text>
        <Text style={styles.tipText}>
          Consistently upload your content to get more accurate and personalized selling strategies over time.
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
  card: {
    flexDirection: "row",
    alignItems: "center",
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
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: colors.textSecondary,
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
  },
  repurposeButton: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 100,
  },
});