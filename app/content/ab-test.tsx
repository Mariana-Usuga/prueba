import React, { useState } from "react";
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Image, 
  TouchableOpacity 
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { 
  ArrowRight, 
  CheckCircle, 
  Sparkles, 
  BarChart, 
  ChevronDown, 
  ChevronUp 
} from "lucide-react-native";
import colors from "@/constants/colors";
import { useContent } from "@/providers/ContentProvider";
import GradientButton from "@/components/GradientButton";

export default function ABTestScreen() {
  const { currentContent, currentSubscription } = useContent();
  const [selectedVariant, setSelectedVariant] = useState<'a' | 'b' | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    comparison: true,
    recommendation: false,
  });
  
  const isPremium = currentSubscription === "growth" || currentSubscription === "pro";

  if (!currentContent) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No content selected</Text>
      </View>
    );
  }

  const toggleSection = (section: string) => {
    setExpandedSections({
      ...expandedSections,
      [section]: !expandedSections[section],
    });
  };

  const renderSectionHeader = (title: string, section: string) => (
    <TouchableOpacity 
      style={styles.sectionHeader} 
      onPress={() => toggleSection(section)}
    >
      <Text style={styles.sectionTitle}>{title}</Text>
      {expandedSections[section] ? (
        <ChevronUp size={20} color={colors.text} />
      ) : (
        <ChevronDown size={20} color={colors.text} />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>A/B Test</Text>
        <Text style={styles.headerSubtitle}>
          Compare content variations
        </Text>
      </LinearGradient>

      {!isPremium && (
        <View style={styles.upgradeContainer}>
          <Text style={styles.upgradeTitle}>Unlock A/B Testing</Text>
          <Text style={styles.upgradeText}>
            Upgrade to Growth Plan or higher to generate and compare content variations.
          </Text>
          <GradientButton
            title="Upgrade Now"
            onPress={() => {}}
            style={styles.upgradeButton}
          />
        </View>
      )}

      <View style={styles.contentContainer}>
        <View style={styles.variantContainer}>
          <TouchableOpacity 
            style={[
              styles.variantCard, 
              selectedVariant === 'a' && styles.selectedVariant,
              !isPremium && styles.disabledVariant
            ]}
            onPress={() => isPremium && setSelectedVariant('a')}
            disabled={!isPremium}
          >
            <Text style={styles.variantLabel}>Variant A</Text>
            <Image 
              source={{ uri: currentContent.imageUri }} 
              style={styles.variantImage} 
            />
            <Text style={styles.variantScore}>Viral Score: 78</Text>
            {selectedVariant === 'a' && (
              <View style={styles.selectedIndicator}>
                <CheckCircle size={20} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>
          
          <View style={styles.vsContainer}>
            <ArrowRight size={20} color={colors.primary} />
          </View>
          
          <TouchableOpacity 
            style={[
              styles.variantCard, 
              selectedVariant === 'b' && styles.selectedVariant,
              !isPremium && styles.disabledVariant
            ]}
            onPress={() => isPremium && setSelectedVariant('b')}
            disabled={!isPremium}
          >
            <Text style={styles.variantLabel}>Variant B</Text>
            <Image 
              source={{ uri: currentContent.imageUri }} 
              style={[styles.variantImage, styles.variantBImage]} 
            />
            <Text style={styles.variantScore}>Viral Score: 85</Text>
            {selectedVariant === 'b' && (
              <View style={styles.selectedIndicator}>
                <CheckCircle size={20} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {isPremium && (
          <GradientButton
            title={selectedVariant ? "Use Selected Variant" : "Select a Variant"}
            onPress={() => {}}
            disabled={!selectedVariant}
            style={styles.selectButton}
          />
        )}
      </View>

      <View style={[styles.analysisContainer, !isPremium && styles.disabledContainer]}>
        {renderSectionHeader("Comparison Analysis", "comparison")}
        {expandedSections.comparison && (
          <View style={styles.sectionContent}>
            <View style={styles.comparisonItem}>
              <View style={styles.comparisonHeader}>
                <Sparkles size={18} color={colors.primary} />
                <Text style={styles.comparisonTitle}>Visual Appeal</Text>
              </View>
              <View style={styles.comparisonBars}>
                <View style={styles.comparisonBar}>
                  <Text style={styles.comparisonLabel}>Variant A</Text>
                  <View style={styles.barContainer}>
                    <View style={[styles.bar, { width: "70%" }]} />
                  </View>
                  <Text style={styles.comparisonValue}>70%</Text>
                </View>
                <View style={styles.comparisonBar}>
                  <Text style={styles.comparisonLabel}>Variant B</Text>
                  <View style={styles.barContainer}>
                    <View style={[styles.bar, { width: "85%" }]} />
                  </View>
                  <Text style={styles.comparisonValue}>85%</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.comparisonItem}>
              <View style={styles.comparisonHeader}>
                <BarChart size={18} color={colors.primary} />
                <Text style={styles.comparisonTitle}>Engagement Potential</Text>
              </View>
              <View style={styles.comparisonBars}>
                <View style={styles.comparisonBar}>
                  <Text style={styles.comparisonLabel}>Variant A</Text>
                  <View style={styles.barContainer}>
                    <View style={[styles.bar, { width: "65%" }]} />
                  </View>
                  <Text style={styles.comparisonValue}>65%</Text>
                </View>
                <View style={styles.comparisonBar}>
                  <Text style={styles.comparisonLabel}>Variant B</Text>
                  <View style={styles.barContainer}>
                    <View style={[styles.bar, { width: "80%" }]} />
                  </View>
                  <Text style={styles.comparisonValue}>80%</Text>
                </View>
              </View>
            </View>
          </View>
        )}
        
        {renderSectionHeader("AI Recommendation", "recommendation")}
        {expandedSections.recommendation && (
          <View style={styles.sectionContent}>
            <View style={styles.recommendationCard}>
              <Text style={styles.recommendationTitle}>
                Variant B is Recommended
              </Text>
              <Text style={styles.recommendationText}>
                Variant B has a higher viral potential due to better lighting, more dynamic composition, and stronger visual hierarchy. The product is more clearly visible and the overall aesthetic aligns better with current platform trends.
              </Text>
              <View style={styles.keyDifferences}>
                <Text style={styles.keyDifferencesTitle}>Key Differences:</Text>
                <View style={styles.differenceItem}>
                  <View style={styles.bulletPoint} />
                  <Text style={styles.differenceText}>
                    Variant B has 20% better lighting quality
                  </Text>
                </View>
                <View style={styles.differenceItem}>
                  <View style={styles.bulletPoint} />
                  <Text style={styles.differenceText}>
                    Product positioning is more central in Variant B
                  </Text>
                </View>
                <View style={styles.differenceItem}>
                  <View style={styles.bulletPoint} />
                  <Text style={styles.differenceText}>
                    Color contrast is 15% stronger in Variant B
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}
        
        {!isPremium && (
          <View style={styles.upgradeOverlay}>
            <Text style={styles.upgradeOverlayText}>
              Upgrade to access A/B testing
            </Text>
          </View>
        )}
      </View>

      <View style={styles.tipContainer}>
        <Text style={styles.tipTitle}>A/B Testing Tips</Text>
        <Text style={styles.tipText}>
          For best results, test one variable at a time (e.g., background color, product angle, or lighting). This helps identify exactly what impacts performance.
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
  contentContainer: {
    margin: 16,
  },
  variantContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  variantCard: {
    width: "45%",
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: "relative",
  },
  selectedVariant: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  disabledVariant: {
    opacity: 0.7,
  },
  variantLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },
  variantImage: {
    width: "100%",
    height: 150,
    borderRadius: 8,
    marginBottom: 8,
  },
  variantBImage: {
    opacity: 0.8,
    transform: [{ rotate: "5deg" }],
  },
  variantScore: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "500",
  },
  selectedIndicator: {
    position: "absolute",
    top: -10,
    right: -10,
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 2,
  },
  vsContainer: {
    width: "10%",
    alignItems: "center",
  },
  selectButton: {
    marginTop: 20,
  },
  analysisContainer: {
    margin: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: "relative",
  },
  disabledContainer: {
    opacity: 0.7,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
  },
  sectionContent: {
    paddingVertical: 12,
  },
  comparisonItem: {
    marginBottom: 16,
  },
  comparisonHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  comparisonTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginLeft: 8,
  },
  comparisonBars: {
    marginLeft: 8,
  },
  comparisonBar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  comparisonLabel: {
    width: 70,
    fontSize: 14,
    color: colors.textSecondary,
  },
  barContainer: {
    flex: 1,
    height: 10,
    backgroundColor: "#E2E8F0",
    borderRadius: 5,
    marginHorizontal: 8,
    overflow: "hidden",
  },
  bar: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 5,
  },
  comparisonValue: {
    width: 40,
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
    textAlign: "right",
  },
  recommendationCard: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 16,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.success,
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 16,
  },
  keyDifferences: {
    marginTop: 8,
  },
  keyDifferencesTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  differenceItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  bulletPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 6,
    marginRight: 8,
  },
  differenceText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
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