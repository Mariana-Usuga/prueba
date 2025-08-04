import React, { useState } from "react";
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  RefreshControl,
  TouchableOpacity
} from "react-native";
import { useRouter } from "expo-router";
import { Sparkles, Lightbulb, TrendingUp } from "lucide-react-native";
import { useContent } from "@/providers/ContentProvider";
import colors from "@/constants/colors";
import ContentCard from "@/components/ContentCard";
import EmptyState from "@/components/EmptyState";
import GradientButton from "@/components/GradientButton";
import { LinearGradient } from "expo-linear-gradient";
import { trpc } from "@/lib/trpc";

export default function DashboardScreen() {
  const router = useRouter();
  const { contentItems, currentSubscription } = useContent();
  const [refreshing, setRefreshing] = useState(false);
  
  // Test tRPC connection
  const hiMutation = trpc.example.hi.useMutation();
  
  const testBackend = () => {
    hiMutation.mutate({ name: "QuickFyre User" });
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    // Simulate a refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.welcomeText}>Welcome to</Text>
              <Text style={styles.brandText}>QuickFyre</Text>
            </View>
            <View style={styles.planBadge}>
              <Text style={styles.planText}>
                {currentSubscription.charAt(0).toUpperCase() + currentSubscription.slice(1)}
              </Text>
            </View>
          </View>
          <Text style={styles.subtitleText}>
            AI-powered growth assistant for content creators
          </Text>
          <View style={styles.buttonContainer}>
            <GradientButton
              title="Create Content"
              onPress={() => router.push("/upload")}
              gradientColors={["rgba(255, 255, 255, 0.2)", "rgba(255, 255, 255, 0.1)"] as const}
              textStyle={{ color: "#FFFFFF", fontWeight: "700" }}
              style={styles.uploadButton}
              icon={<Sparkles size={20} color="#FFFFFF" />}
            />
            <TouchableOpacity
              style={styles.testButton}
              onPress={testBackend}
              disabled={hiMutation.isPending}
            >
              <Text style={styles.testButtonText}>
                {hiMutation.isPending ? "Testing..." : "Test Backend"}
              </Text>
            </TouchableOpacity>
          </View>
          {hiMutation.data && (
            <View style={styles.testResult}>
              <Text style={styles.testResultText}>
                Backend Response: {hiMutation.data.hello} at {hiMutation.data.date.toLocaleTimeString()}
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );

  const renderRecentUploads = () => {
    if (contentItems.length === 0) {
      return null;
    }

    return (
      <View style={styles.recentContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Uploads</Text>
          <TouchableOpacity onPress={() => router.push('/insights')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        {contentItems.slice(0, 3).map((item) => (
          <ContentCard key={item.id} content={item} compact />
        ))}
      </View>
    );
  };

  const renderTipOfTheDay = () => (
    <View style={styles.tipContainer}>
      <View style={styles.tipHeader}>
        <Lightbulb size={20} color={colors.primary} />
        <Text style={styles.tipTitle}>Tip of the Day</Text>
      </View>
      <Text style={styles.tipText}>
        Post consistently at peak hours for your audience. Our AI suggests the best times based on your content performance and platform analytics.
      </Text>
      <TouchableOpacity style={styles.tipAction} onPress={() => router.push('/calendar')}>
        <TrendingUp size={16} color={colors.primary} />
        <Text style={styles.tipActionText}>View Calendar</Text>
      </TouchableOpacity>
    </View>
  );

  if (contentItems.length === 0) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.emptyContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderHeader()}
        {renderTipOfTheDay()}
        <EmptyState />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {renderHeader()}
      
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Text style={styles.statValue}>{contentItems.length}</Text>
          </View>
          <Text style={styles.statLabel}>Total Content</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Text style={styles.statValue}>
              {Math.round(contentItems.reduce((sum, item) => sum + item.viralScore, 0) / contentItems.length)}
            </Text>
          </View>
          <Text style={styles.statLabel}>Avg. Score</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Text style={styles.statValue}>
              {contentItems.filter(item => item.viralScore > 70).length}
            </Text>
          </View>
          <Text style={styles.statLabel}>High Performers</Text>
        </View>
      </View>

      {renderRecentUploads()}
      {renderTipOfTheDay()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  headerContainer: {
    marginBottom: 24,
  },
  headerGradient: {
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  headerContent: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 16,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 4,
  },
  brandText: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  subtitleText: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.7)",
    marginBottom: 24,
    lineHeight: 22,
  },
  planBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  planText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  uploadButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  testButton: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  testButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  testResult: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  testResultText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "500",
  },
  statsContainer: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.tabBarActiveBackground,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.5,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  recentContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  tipContainer: {
    backgroundColor: colors.card,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  tipHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  tipTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginLeft: 8,
  },
  tipText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  tipAction: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
  },
  tipActionText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
    marginLeft: 6,
  },
});