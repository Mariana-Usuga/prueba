import React, { useState } from "react";
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  Image, 
  TouchableOpacity 
} from "react-native";
import { useRouter } from "expo-router";
import { 
  ChevronDown, 
  ChevronUp, 
  Copy, 
  Share2, 
  Save, 
  Sparkles
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "@/constants/colors";
import { useContent } from "@/providers/ContentProvider";
import ViralScoreBar from "@/components/ViralScoreBar";
import GradientButton from "@/components/GradientButton";
import LoadingIndicator from "@/components/LoadingIndicator";
import EmptyState from "@/components/EmptyState";

type CaptionTone = 'funny' | 'edgy' | 'pro';

export default function InsightsScreen() {
  const router = useRouter();
  const { currentContent, currentSubscription, isLoading } = useContent();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    captions: true,
    hashtags: false,
    improvements: false,
    strengths: false,
    weaknesses: false,
  });
  const [captionTone, setCaptionTone] = useState<CaptionTone>('funny');

  if (isLoading) {
    return <LoadingIndicator />;
  }

  if (!currentContent) {
    return (
      <View style={styles.container}>
        <EmptyState 
          title="No Content Selected" 
          message="Upload content first to see AI-powered insights" 
        />
      </View>
    );
  }

  const toggleSection = (section: string) => {
    setExpandedSections({
      ...expandedSections,
      [section]: !expandedSections[section],
    });
  };

  const isPremium = currentSubscription !== "free";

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

  const renderQualityMeter = () => {
    const score = currentContent.qualityScore;
    
    return (
      <View style={styles.qualityContainer}>
        <View style={styles.qualityHeader}>
          <Text style={styles.qualityTitle}>Quality Score</Text>
          <Text style={styles.qualityScore}>{score}/100</Text>
        </View>
        <View style={styles.qualityBarContainer}>
          <View style={[styles.qualityBar, { width: `${score}%` }]} />
        </View>
      </View>
    );
  };

  const renderToneToggle = () => (
    <View style={styles.toneToggleContainer}>
      <Text style={styles.toneToggleTitle}>Caption Tone:</Text>
      <View style={styles.toneButtons}>
        {(['funny', 'edgy', 'pro'] as CaptionTone[]).map((tone) => (
          <TouchableOpacity
            key={tone}
            style={[
              styles.toneButton,
              captionTone === tone && styles.activeToneButton
            ]}
            onPress={() => setCaptionTone(tone)}
          >
            <Text style={[
              styles.toneButtonText,
              captionTone === tone && styles.activeToneButtonText
            ]}>
              {tone.charAt(0).toUpperCase() + tone.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: currentContent.imageUri }} 
          style={styles.image}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.7)"]}
          style={styles.imageOverlay}
        >
          <Text style={styles.imageTitle}>{currentContent.title}</Text>
        </LinearGradient>
      </View>

      <View style={styles.scoreSection}>
        <ViralScoreBar 
          score={currentContent.viralScore} 
          blurred={currentSubscription === "free"}
        />
        
        {isPremium && renderQualityMeter()}
        
        <View style={styles.metaInfo}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Tone</Text>
            <Text style={styles.metaValue}>{currentContent.tone}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Audience</Text>
            <Text style={styles.metaValue}>{currentContent.suggestedAudience}</Text>
          </View>
        </View>
        
        <View style={styles.platformContainer}>
          <Text style={styles.platformLabel}>Recommended Platforms</Text>
          <View style={styles.platformList}>
            {currentContent.recommendedPlatforms.map((platform) => (
              <View key={platform} style={styles.platformBadge}>
                <Text style={styles.platformText}>{platform}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.contentSection}>
        {renderSectionHeader("Caption Variations", "captions")}
        {expandedSections.captions && (
          <View style={styles.sectionContent}>
            {renderToneToggle()}
            {currentContent.suggestedCaptions.map((caption, index) => (
              <View key={index} style={styles.captionItem}>
                <Text style={styles.captionText}>{caption}</Text>
                <TouchableOpacity style={styles.copyButton}>
                  <Copy size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
        
        {renderSectionHeader("Hashtag Sets", "hashtags")}
        {expandedSections.hashtags && (
          <View style={styles.sectionContent}>
            {currentContent.suggestedHashtags.map((set, index) => (
              <View key={index} style={styles.hashtagSet}>
                <View style={styles.hashtagHeader}>
                  <Text style={styles.hashtagSetTitle}>Set {index + 1}</Text>
                  <TouchableOpacity style={styles.copyButton}>
                    <Copy size={16} color={colors.primary} />
                  </TouchableOpacity>
                </View>
                <View style={styles.hashtagList}>
                  {set.map((tag) => (
                    <View key={tag} style={styles.hashtagBadge}>
                      <Text style={styles.hashtagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
        
        {renderSectionHeader("Improvement Suggestions", "improvements")}
        {expandedSections.improvements && (
          <View style={styles.sectionContent}>
            {currentContent.improvementSuggestions.map((suggestion, index) => (
              <View key={index} style={styles.suggestionItem}>
                <View style={styles.bulletPoint} />
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </View>
            ))}
          </View>
        )}
        
        {renderSectionHeader("Content Strengths", "strengths")}
        {expandedSections.strengths && (
          <View style={styles.sectionContent}>
            {currentContent.strengths.map((strength, index) => (
              <View key={index} style={styles.strengthItem}>
                <View style={[styles.bulletPoint, styles.strengthBullet]} />
                <Text style={styles.strengthText}>{strength}</Text>
              </View>
            ))}
          </View>
        )}
        
        {renderSectionHeader("Areas for Improvement", "weaknesses")}
        {expandedSections.weaknesses && (
          <View style={styles.sectionContent}>
            {currentContent.weaknesses.map((weakness, index) => (
              <View key={index} style={styles.weaknessItem}>
                <View style={[styles.bulletPoint, styles.weaknessBullet]} />
                <Text style={styles.weaknessText}>{weakness}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.trendSection}>
        <View style={styles.trendHeader}>
          <Sparkles size={20} color={colors.primary} />
          <Text style={styles.trendTitle}>Auto Trend Match</Text>
        </View>
        <Text style={styles.trendName}>{currentContent.trendMatch.trend}</Text>
        <Text style={styles.trendExplanation}>
          {currentContent.trendMatch.explanation}
        </Text>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton}>
          <Share2 size={20} color={colors.text} />
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Save size={20} color={colors.text} />
          <Text style={styles.actionText}>Save</Text>
        </TouchableOpacity>
        
        <GradientButton
          title="Repurpose This"
          onPress={() => router.push('/repurpose')}
          style={styles.repurposeButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  imageContainer: {
    position: "relative",
    height: 250,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingTop: 40,
  },
  imageTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  scoreSection: {
    backgroundColor: colors.card,
    borderRadius: 16,
    margin: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  qualityContainer: {
    marginTop: 16,
  },
  qualityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  qualityTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  qualityScore: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.success,
  },
  qualityBarContainer: {
    height: 12,
    backgroundColor: "#E2E8F0",
    borderRadius: 6,
    overflow: "hidden",
  },
  qualityBar: {
    height: "100%",
    backgroundColor: colors.success,
    borderRadius: 6,
  },
  metaInfo: {
    flexDirection: "row",
    marginTop: 16,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  platformContainer: {
    marginTop: 16,
  },
  platformLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  platformList: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  platformBadge: {
    backgroundColor: "rgba(108, 92, 231, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  platformText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "500",
  },
  contentSection: {
    backgroundColor: colors.card,
    borderRadius: 16,
    margin: 16,
    marginTop: 0,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
  toneToggleContainer: {
    marginBottom: 16,
  },
  toneToggleTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  toneButtons: {
    flexDirection: "row",
    gap: 8,
  },
  toneButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeToneButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  toneButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  activeToneButtonText: {
    color: "#FFFFFF",
  },
  captionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  captionText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  copyButton: {
    padding: 4,
  },
  hashtagSet: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  hashtagHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  hashtagSetTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  hashtagList: {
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
  suggestionItem: {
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
  suggestionText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  strengthItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  strengthBullet: {
    backgroundColor: colors.success,
  },
  strengthText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  weaknessItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  weaknessBullet: {
    backgroundColor: colors.danger,
  },
  weaknessText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  trendSection: {
    backgroundColor: colors.card,
    borderRadius: 16,
    margin: 16,
    marginTop: 0,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  trendHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  trendTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginLeft: 8,
  },
  trendName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
    marginBottom: 8,
  },
  trendExplanation: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 16,
    marginHorizontal: 16,
    marginBottom: 100,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  actionText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
  },
  repurposeButton: {
    flex: 1,
    marginLeft: 16,
  },
});