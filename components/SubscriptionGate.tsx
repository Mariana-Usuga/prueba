import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Crown, Lock } from 'lucide-react-native';
import { SubscriptionTier, hasFeature, getUpgradeMessage } from '@/constants/subscription';
import { useContent } from '@/providers/ContentProvider';
import { colors } from '@/constants/colors';

interface SubscriptionGateProps {
  feature: string;
  requiredTier: SubscriptionTier;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showUpgradePrompt?: boolean;
}

export const SubscriptionGate: React.FC<SubscriptionGateProps> = ({
  feature,
  requiredTier,
  children,
  fallback,
  showUpgradePrompt = true,
}) => {
  const { currentSubscription } = useContent();
  
  const hasAccess = hasFeature(currentSubscription, feature);
  
  if (hasAccess) {
    return <>{children}</>;
  }
  
  if (fallback) {
    return <>{fallback}</>;
  }
  
  if (!showUpgradePrompt) {
    return null;
  }
  
  return (
    <View style={styles.upgradePrompt}>
      <View style={styles.lockContainer}>
        <Lock size={24} color={colors.text.secondary} />
      </View>
      <Text style={styles.upgradeTitle}>Premium Feature</Text>
      <Text style={styles.upgradeMessage}>
        {getUpgradeMessage(currentSubscription, requiredTier)}
      </Text>
      <TouchableOpacity
        style={styles.upgradeButton}
        onPress={() => router.push('/upgrade')}
      >
        <Crown size={16} color="white" />
        <Text style={styles.upgradeButtonText}>Upgrade Now</Text>
      </TouchableOpacity>
    </View>
  );
};

interface FeatureBlurProps {
  feature: string;
  children: React.ReactNode;
  blurIntensity?: number;
}

export const FeatureBlur: React.FC<FeatureBlurProps> = ({
  feature,
  children,
  blurIntensity = 5,
}) => {
  const { currentSubscription } = useContent();
  const isBlurred = hasFeature(currentSubscription, feature) && 
    // Check if feature is marked as blurred in subscription config
    currentSubscription === 'free';
  
  if (!isBlurred) {
    return <>{children}</>;
  }
  
  return (
    <View style={[styles.blurContainer, { opacity: 0.3 }]}>
      {children}
      <View style={styles.blurOverlay}>
        <Lock size={20} color={colors.text.secondary} />
        <Text style={styles.blurText}>Upgrade to view</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  upgradePrompt: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    margin: 16,
  },
  lockContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  upgradeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 8,
  },
  upgradeMessage: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  upgradeButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  upgradeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  blurContainer: {
    position: 'relative',
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    gap: 4,
  },
  blurText: {
    fontSize: 12,
    color: colors.text.secondary,
    fontWeight: '500',
  },
});