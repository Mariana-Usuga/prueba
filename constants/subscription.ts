export type SubscriptionTier = 'free' | 'insight' | 'growth' | 'pro';

export interface SubscriptionFeature {
  name: string;
  included: boolean;
  blurred?: boolean;
}

export const subscriptionTiers: Record<SubscriptionTier, {
  name: string;
  price: number;
  features: SubscriptionFeature[];
}> = {
  free: {
    name: 'Free Plan',
    price: 0,
    features: [
      { name: 'Image upload', included: true },
      { name: 'Basic suggestions', included: true },
      { name: 'Viral score', included: true, blurred: true },
      { name: 'Video analysis', included: false },
      { name: 'Strategy tools', included: false },
      { name: 'A/B tests', included: false },
      { name: 'Content repurposing', included: false },
    ],
  },
  insight: {
    name: 'Insight Plan',
    price: 15,
    features: [
      { name: 'Image upload', included: true },
      { name: 'Basic suggestions', included: true },
      { name: 'Viral score', included: true },
      { name: 'Full image analysis', included: true },
      { name: 'Video analysis', included: false },
      { name: 'Strategy tools', included: false },
      { name: 'A/B tests', included: false },
      { name: 'Content repurposing', included: false },
    ],
  },
  growth: {
    name: 'Growth Plan',
    price: 49,
    features: [
      { name: 'Image upload', included: true },
      { name: 'Basic suggestions', included: true },
      { name: 'Viral score', included: true },
      { name: 'Full image analysis', included: true },
      { name: 'Video analysis', included: true },
      { name: 'Strategy tools', included: true },
      { name: 'A/B tests', included: true },
      { name: 'Content repurposing', included: false },
    ],
  },
  pro: {
    name: 'Pro+ Plan',
    price: 99,
    features: [
      { name: 'Image upload', included: true },
      { name: 'Basic suggestions', included: true },
      { name: 'Viral score', included: true },
      { name: 'Full image analysis', included: true },
      { name: 'Video analysis', included: true },
      { name: 'Strategy tools', included: true },
      { name: 'A/B tests', included: true },
      { name: 'Content repurposing', included: true },
      { name: 'Campaign mode', included: true },
    ],
  },
};