import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { Calendar as CalendarIcon, Clock, Tag } from "lucide-react-native";
import colors from "@/constants/colors";
import { useContent } from "@/providers/ContentProvider";
import EmptyState from "@/components/EmptyState";
import GradientButton from "@/components/GradientButton";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarScreen() {
  const { contentItems, currentSubscription } = useContent();
  
  const isPremium = currentSubscription !== "free";

  if (contentItems.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState 
          title="No Content Calendar Yet" 
          message="Upload content to get AI-suggested posting schedules" 
        />
      </View>
    );
  }

  const renderWeekView = () => {
    const today = new Date();
    const currentDay = today.getDay();
    
    return (
      <View style={styles.weekContainer}>
        {DAYS.map((day, index) => (
          <View 
            key={day} 
            style={[
              styles.dayColumn, 
              index === currentDay && styles.currentDay
            ]}
          >
            <Text style={[
              styles.dayText,
              index === currentDay && styles.currentDayText
            ]}>
              {day}
            </Text>
            <Text style={[
              styles.dateText,
              index === currentDay && styles.currentDayText
            ]}>
              {new Date(today.getTime() + (index - currentDay) * 86400000).getDate()}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Content Calendar</Text>
        <Text style={styles.headerSubtitle}>
          AI-suggested posting schedule
        </Text>
      </View>

      {!isPremium && (
        <View style={styles.upgradeContainer}>
          <Text style={styles.upgradeTitle}>Unlock Calendar Features</Text>
          <Text style={styles.upgradeText}>
            Upgrade to get AI-suggested posting schedules tailored to your content.
          </Text>
          <GradientButton
            title="Upgrade Now"
            onPress={() => {}}
            style={styles.upgradeButton}
          />
        </View>
      )}

      {renderWeekView()}

      <View style={styles.scheduleContainer}>
        <Text style={styles.sectionTitle}>Upcoming Posts</Text>
        
        <TouchableOpacity 
          style={[styles.scheduleItem, !isPremium && styles.lockedItem]}
          disabled={!isPremium}
        >
          <View style={styles.scheduleTime}>
            <CalendarIcon size={16} color={colors.primary} />
            <Text style={styles.timeText}>Today</Text>
            <Clock size={16} color={colors.primary} />
            <Text style={styles.timeText}>6:00 PM</Text>
          </View>
          <View style={styles.scheduleContent}>
            <Text style={styles.scheduleTitle}>Product Showcase</Text>
            <Text style={styles.scheduleDescription}>
              Share your latest product with a focus on key features
            </Text>
            <View style={styles.tagContainer}>
              <Tag size={14} color={colors.textSecondary} />
              <Text style={styles.tagText}>Instagram</Text>
            </View>
          </View>
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.scheduleItem, !isPremium && styles.lockedItem]}
          disabled={!isPremium}
        >
          <View style={styles.scheduleTime}>
            <CalendarIcon size={16} color={colors.primary} />
            <Text style={styles.timeText}>Tomorrow</Text>
            <Clock size={16} color={colors.primary} />
            <Text style={styles.timeText}>12:00 PM</Text>
          </View>
          <View style={styles.scheduleContent}>
            <Text style={styles.scheduleTitle}>Customer Testimonial</Text>
            <Text style={styles.scheduleDescription}>
              Share positive feedback from a customer using your product
            </Text>
            <View style={styles.tagContainer}>
              <Tag size={14} color={colors.textSecondary} />
              <Text style={styles.tagText}>TikTok</Text>
            </View>
          </View>
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.scheduleItem, !isPremium && styles.lockedItem]}
          disabled={!isPremium}
        >
          <View style={styles.scheduleTime}>
            <CalendarIcon size={16} color={colors.primary} />
            <Text style={styles.timeText}>Friday</Text>
            <Clock size={16} color={colors.primary} />
            <Text style={styles.timeText}>3:00 PM</Text>
          </View>
          <View style={styles.scheduleContent}>
            <Text style={styles.scheduleTitle}>How-to Tutorial</Text>
            <Text style={styles.scheduleDescription}>
              Create a short tutorial showing how to use your product
            </Text>
            <View style={styles.tagContainer}>
              <Tag size={14} color={colors.textSecondary} />
              <Text style={styles.tagText}>YouTube Shorts</Text>
            </View>
          </View>
          {!isPremium && <View style={styles.lockedOverlay} />}
        </TouchableOpacity>
      </View>

      <View style={styles.tipContainer}>
        <Text style={styles.tipTitle}>Calendar Insights</Text>
        <Text style={styles.tipText}>
          Our AI analyzes your content performance and audience behavior to suggest the best posting times and content types.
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
  weekContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: colors.card,
    margin: 16,
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  dayColumn: {
    alignItems: "center",
    padding: 8,
    borderRadius: 8,
  },
  currentDay: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
  },
  currentDayText: {
    color: "#FFFFFF",
  },
  scheduleContainer: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 12,
  },
  scheduleItem: {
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
  lockedItem: {
    opacity: 0.7,
  },
  scheduleTime: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  timeText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "500",
    marginLeft: 4,
    marginRight: 12,
  },
  scheduleContent: {
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    paddingLeft: 12,
  },
  scheduleTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  scheduleDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  tagContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  tagText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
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
  },
});