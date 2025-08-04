import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, X, Crown, Zap, Star, ArrowLeft } from 'lucide-react-native';
import { subscriptionTiers, SubscriptionTier } from '@/constants/subscription';
import { useContent } from '@/providers/ContentProvider';
import { colors } from '@/constants/colors';

const { width } = Dimensions.get('window');

interface PricingCardProps {
  tier: SubscriptionTier;
  isCurrentPlan: boolean;
  onSelect: (tier: SubscriptionTier) => void;
}

const PricingCard: React.FC<PricingCardProps> = ({ tier, isCurrentPlan, onSelect }) => {
  const tierInfo = subscriptionTiers[tier];
  const isPopular = tierInfo.popular;
  const isFree = tier === 'free';

  const getCardIcon = () => {
    switch (tier) {
      case 'free': return <Star size={24} color={colors.text.secondary} />;
      case 'insight': return <Zap size={24} color={colors.primary} />;
      case 'growth': return <Zap size={24} color={colors.accent} />;
      case 'pro': return <Crown size={24} color={colors.warning} />;
      default: return null;
    }
  };

  const getGradientColors = () => {
    if (isCurrentPlan) return [colors.success + '20', colors.success + '10'];
    if (isPopular) return [colors.primary + '20', colors.primary + '10'];
    return [colors.surface, colors.surface];
  };

  const getBorderColor = () => {
    if (isCurrentPlan) return colors.success;
    if (isPopular) return colors.primary;
    return colors.border;
  };

  return (
    <TouchableOpacity
      style={[
        styles.pricingCard,
        { borderColor: getBorderColor() },
        isPopular && styles.popularCard,
        isCurrentPlan && styles.currentCard
      ]}
      onPress={() => onSelect(tier)}
      disabled={isCurrentPlan}
    >
      <LinearGradient
        colors={getGradientColors()}
        style={styles.cardGradient}
      >
        {isPopular && (
          <View style={styles.popularBadge}>
            <Text style={styles.popularText}>MOST POPULAR</Text>
          </View>
        )}
        
        {isCurrentPlan && (
          <View style={styles.currentBadge}>
            <Text style={styles.currentText}>CURRENT PLAN</Text>
          </View>
        )}

        <View style={styles.cardHeader}>
          <View style={styles.tierInfo}>
            <Text style={styles.tierEmoji}>{tierInfo.emoji}</Text>
            <Text style={styles.tierName}>{tierInfo.name}</Text>
            {getCardIcon()}
          </View>
          
          <View style={styles.priceInfo}>
            <Text style={styles.price}>
              {isFree ? 'Free' : `$${tierInfo.price}`}
            </Text>
            {!isFree && (
              <Text style={styles.period}>/{tierInfo.period}</Text>
            )}
          </View>
        </View>

        <Text style={styles.description}>{tierInfo.description}</Text>

        <View style={styles.highlightsContainer}>
          {tierInfo.highlights.map((highlight, index) => (
            <View key={index} style={styles.highlightItem}>
              <Check size={16} color={colors.success} />
              <Text style={styles.highlightText}>{highlight}</Text>
            </View>
          ))}
        </View>

        <View style={styles.featuresContainer}>
          {tierInfo.features.slice(0, 5).map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              {feature.included ? (
                <Check size={16} color={colors.success} />
              ) : (
                <X size={16} color={colors.text.secondary} />
              )}
              <Text style={[
                styles.featureText,
                !feature.included && styles.featureTextDisabled
              ]}>
                {feature.name}
              </Text>
            </View>
          ))}
          {tierInfo.features.length > 5 && (
            <Text style={styles.moreFeatures}>
              +{tierInfo.features.length - 5} more features
            </Text>
          )}
        </View>

        {tierInfo.limitations && tierInfo.limitations.length > 0 && (
          <View style={styles.limitationsContainer}>
            <Text style={styles.limitationsTitle}>Limitations:</Text>
            {tierInfo.limitations.map((limitation, index) => (
              <Text key={index} style={styles.limitationText}>
                • {limitation}
              </Text>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.selectButton,
            isCurrentPlan && styles.currentButton,
            isPopular && !isCurrentPlan && styles.popularButton
          ]}
          onPress={() => onSelect(tier)}
          disabled={isCurrentPlan}
        >
          <Text style={[
            styles.selectButtonText,
            isCurrentPlan && styles.currentButtonText,
            isPopular && !isCurrentPlan && styles.popularButtonText
          ]}>
            {isCurrentPlan ? 'Current Plan' : isFree ? 'Continue with Free' : 'Upgrade Now'}
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default function UpgradePage() {
  const { currentSubscription, updateSubscription } = useContent();
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier | null>(null);

  const handleSelectTier = async (tier: SubscriptionTier) => {
    if (tier === currentSubscription) return;
    
    setSelectedTier(tier);
    
    if (tier === 'free') {
      Alert.alert(
        'Downgrade to Free',
        'Are you sure you want to downgrade to the free plan? You will lose access to premium features.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Downgrade',
            style: 'destructive',
            onPress: async () => {
              await updateSubscription(tier);
              Alert.alert('Success', 'You have been downgraded to the free plan.');
              router.back();
            }
          }
        ]
      );
      return;
    }

    // For paid tiers, show upgrade confirmation
    const tierInfo = subscriptionTiers[tier];
    Alert.alert(
      `Upgrade to ${tierInfo.name}`,
      `You are about to upgrade to ${tierInfo.name} for $${tierInfo.price}/${tierInfo.period}. This feature is not yet implemented.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: async () => {
            // TODO: Implement actual payment processing
            await updateSubscription(tier);
            Alert.alert('Success!', `You have been upgraded to ${tierInfo.name}!`);
            router.back();
          }
        }
      ]
    );
  };

  const tiers: SubscriptionTier[] = ['free', 'insight', 'growth', 'pro'];

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Choose Your Plan',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text.primary,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }} 
      />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Unlock Your Content's Potential</Text>
          <Text style={styles.subtitle}>
            Choose the perfect plan to supercharge your content strategy
          </Text>
        </View>

        <View style={styles.pricingContainer}>
          {tiers.map((tier) => (
            <PricingCard
              key={tier}
              tier={tier}
              isCurrentPlan={tier === currentSubscription}
              onSelect={handleSelectTier}
            />
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            All plans include customer support and regular feature updates.
          </Text>
          <Text style={styles.footerSubtext}>
            Cancel anytime. No hidden fees.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  pricingContainer: {
    paddingHorizontal: 16,
    gap: 16,
  },
  pricingCard: {
    borderRadius: 16,
    borderWidth: 2,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  popularCard: {
    borderWidth: 3,
    transform: [{ scale: 1.02 }],
  },
  currentCard: {
    borderWidth: 3,
  },
  cardGradient: {
    padding: 20,
  },
  popularBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.primary,
    paddingVertical: 8,
    alignItems: 'center',
  },
  popularText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  currentBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.success,
    paddingVertical: 8,
    alignItems: 'center',
  },
  currentText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  cardHeader: {
    marginTop: 32,
    marginBottom: 16,
  },
  tierInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  tierEmoji: {
    fontSize: 24,
  },
  tierName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text.primary,
    flex: 1,
  },
  priceInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  period: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  description: {
    fontSize: 16,
    color: colors.text.secondary,
    lineHeight: 22,
    marginBottom: 16,
  },
  highlightsContainer: {
    marginBottom: 16,
    gap: 8,
  },
  highlightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  highlightText: {
    fontSize: 14,
    color: colors.text.primary,
    fontWeight: '600',
  },
  featuresContainer: {
    marginBottom: 16,
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    color: colors.text.primary,
    flex: 1,
  },
  featureTextDisabled: {
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  moreFeatures: {
    fontSize: 14,
    color: colors.text.secondary,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 4,
  },
  limitationsContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: colors.surface + '50',
    borderRadius: 8,
  },
  limitationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
    marginBottom: 4,
  },
  limitationText: {
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  selectButton: {
    backgroundColor: colors.surface,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  popularButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  currentButton: {
    backgroundColor: colors.success + '20',
    borderColor: colors.success,
  },
  selectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  popularButtonText: {
    color: 'white',
  },
  currentButtonText: {
    color: colors.success,
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});