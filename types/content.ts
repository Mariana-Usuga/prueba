export type Platform = 'TikTok' | 'Instagram' | 'YouTube Shorts' | 'Facebook' | 'LinkedIn' | 'Pinterest' | 'Twitter';

export type ContentType = 'image' | 'video';

export type ToneType = 'Bold' | 'Calm' | 'Playful' | 'Professional' | 'Casual' | 'Luxury' | 'Funny' | 'Edgy';

export type ViralScoreLabel = 'Needs Work' | 'Getting There' | 'Good Potential' | 'Very Viral' | 'Super Viral';

export interface QualityMetrics {
  visualClarity: number;
  lighting: number;
  composition: number;
  pacing: number;
  hookStrength: number;
  overall: number;
}

export interface CaptionOption {
  tone: 'funny' | 'professional' | 'edgy';
  text: string;
}

export interface HashtagSet {
  platform: Platform;
  hashtags: string[];
}

export interface MarketingStrategy {
  title: string;
  description: string;
  implementation: string;
}

export interface ContentAnalysis {
  id: string;
  title: string;
  contentType: ContentType;
  imageUri: string;
  createdAt: Date;
  
  // Core Analysis
  viralScore: number;
  viralScoreLabel: ViralScoreLabel;
  qualityMetrics: QualityMetrics;
  tone: ToneType;
  
  // Audience & Platform
  suggestedAudience: string;
  recommendedPlatform: Platform;
  
  // Content Suggestions
  captionOptions: CaptionOption[];
  hashtagSets: HashtagSet[];
  
  // Improvement & Strategy
  improvementSuggestions: string[];
  trendAlignment: {
    trend: string;
    explanation: string;
    score: number;
  };
  
  // Detailed Breakdown
  strengths: string[];
  weaknesses: string[];
  marketingStrategies: MarketingStrategy[];
  
  // Raw AI Response
  rawAnalysis?: string;
}

export interface ContentUpload {
  uri: string;
  type: ContentType;
  title?: string;
}