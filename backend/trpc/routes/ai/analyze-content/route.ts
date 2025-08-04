import { z } from 'zod';
import { protectedProcedure } from '../../../create-context';
import { VertexAI } from '@google-cloud/vertexai';
import * as path from 'path';
import type { 
  ContentAnalysis, 
  QualityMetrics, 
  ViralScoreLabel, 
  ToneType, 
  Platform,
  CaptionOption,
  HashtagSet,
  MarketingStrategy
} from '../../../../../types/content';

// Initialize Vertex AI with service account
const vertex_ai = new VertexAI({
  project: 'quickfyre98-467100',
  location: 'us-central1',
  googleAuthOptions: {
    keyFilename: path.join(process.cwd(), 'backend/config/service-account.json'),
  },
});

const model = vertex_ai.preview.getGenerativeModel({
  model: 'gemini-1.5-pro',
});

const analyzeContentSchema = z.object({
  imageBase64: z.string().min(1, 'Image data is required'),
  contentType: z.enum(['image', 'video']),
  title: z.string().optional(),
});

function getViralScoreLabel(score: number): ViralScoreLabel {
  if (score >= 90) return 'Super Viral';
  if (score >= 75) return 'Very Viral';
  if (score >= 60) return 'Good Potential';
  if (score >= 40) return 'Getting There';
  return 'Needs Work';
}

function parseAIResponse(rawResponse: string): Partial<ContentAnalysis> {
  try {
    console.log('Raw AI Response for parsing:', rawResponse);
    
    // Try multiple JSON extraction methods
    let jsonString = '';
    
    // Method 1: Look for ```json blocks
    const jsonMatch = rawResponse.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      jsonString = jsonMatch[1].trim();
    }
    
    // Method 2: Look for plain JSON blocks
    if (!jsonString) {
      const plainJsonMatch = rawResponse.match(/```\s*([\s\S]*?)\s*```/);
      if (plainJsonMatch) {
        jsonString = plainJsonMatch[1].trim();
      }
    }
    
    // Method 3: Look for JSON object starting with {
    if (!jsonString) {
      const objectMatch = rawResponse.match(/{[\s\S]*}/); 
      if (objectMatch) {
        jsonString = objectMatch[0];
      }
    }
    
    // Try to parse the extracted JSON
    if (jsonString) {
      console.log('Attempting to parse JSON:', jsonString);
      const parsed = JSON.parse(jsonString);
      console.log('Successfully parsed JSON:', parsed);
      return parsed;
    }
    
    console.log('No JSON found, falling back to text parsing');
    
    // Fallback to text parsing
    const analysis: Partial<ContentAnalysis> = {};
    
    // Extract viral score
    const viralScoreMatch = rawResponse.match(/viral[\s_-]*score[:\s]*(\d+)/i);
    if (viralScoreMatch) {
      analysis.viralScore = parseInt(viralScoreMatch[1]);
      analysis.viralScoreLabel = getViralScoreLabel(analysis.viralScore);
    }
    
    // Extract tone
    const toneMatch = rawResponse.match(/tone[:\s]*["']?([a-zA-Z]+)["']?/i);
    if (toneMatch) {
      analysis.tone = toneMatch[1] as ToneType;
    }
    
    // Extract audience
    const audienceMatch = rawResponse.match(/target[\s_-]*audience[:\s]*["']?([^\n"']+)["']?/i);
    if (audienceMatch) {
      analysis.suggestedAudience = audienceMatch[1].trim();
    }
    
    // Extract platform
    const platformMatch = rawResponse.match(/recommended[\s_-]*platform[:\s]*["']?([^\n"']+)["']?/i);
    if (platformMatch) {
      analysis.recommendedPlatform = platformMatch[1].trim() as Platform;
    }
    
    console.log('Text parsing result:', analysis);
    return analysis;
  } catch (error: unknown) {
    console.error('Error parsing AI response:', error);
    console.error('Raw response that failed:', rawResponse);
    console.error('Raw response length:', rawResponse.length);
    console.error('First 500 chars:', rawResponse.substring(0, 500));
    console.error('Last 500 chars:', rawResponse.substring(Math.max(0, rawResponse.length - 500)));
    return {};
  }
}

export const analyzeContentProcedure = protectedProcedure
  .input(analyzeContentSchema)
  .mutation(async ({ input, ctx }) => {
    try {
      const { imageBase64, contentType, title } = input;
      const userId = ctx.user.uid;

      const prompt = `
You are an expert social media content analyst. Analyze this ${contentType} content and provide a comprehensive analysis.

CRITICAL INSTRUCTIONS:
- Respond with ONLY valid JSON
- No text before or after the JSON
- No markdown code blocks
- No explanations
- Start your response with { and end with }
- Ensure all JSON is properly formatted and escaped

Analyze the content and return this exact JSON structure:

{
  "viralScore": 85,
  "qualityMetrics": {
    "visualClarity": 90,
    "lighting": 75,
    "composition": 88,
    "pacing": 80,
    "hookStrength": 85,
    "overall": 84
  },
  "tone": "Bold",
  "suggestedAudience": "Gen Z fashion shoppers aged 18-25",
  "recommendedPlatform": "TikTok",
  "captionOptions": [
    { "tone": "funny", "text": "When your outfit hits different 💅✨" },
    { "tone": "professional", "text": "Elevate your style with confidence and authenticity." },
    { "tone": "edgy", "text": "Not your average look. Ready to break some necks? 🔥" }
  ],
  "hashtagSets": [
    { "platform": "TikTok", "hashtags": ["#fashion", "#ootd", "#fyp", "#style", "#viral"] },
    { "platform": "Instagram", "hashtags": ["#fashion", "#style", "#ootd", "#trendy", "#fashionista"] },
    { "platform": "Pinterest", "hashtags": ["#fashion", "#style", "#outfit", "#trendy", "#inspiration"] }
  ],
  "improvementSuggestions": [
    "Add a stronger hook in the first 3 seconds",
    "Use brighter lighting to enhance visual clarity",
    "Include trending audio or music for better engagement"
  ],
  "trendAlignment": {
    "trend": "Authentic OOTD content",
    "explanation": "This content aligns with the current trend of authentic, unfiltered outfit showcases",
    "score": 85
  },
  "strengths": [
    "Strong visual composition",
    "Clear subject focus",
    "Engaging content theme"
  ],
  "weaknesses": [
    "Could use better lighting",
    "Hook could be stronger"
  ],
  "marketingStrategies": [
    {
      "title": "Create Urgency",
      "description": "Use time-sensitive language to drive immediate action",
      "implementation": "Add phrases like 'limited time' or 'while supplies last' to your captions"
    },
    {
      "title": "User-Generated Content",
      "description": "Encourage customers to share their own content",
      "implementation": "Create a branded hashtag and offer incentives for user submissions"
    }
  ]
}

Replace the example values with your actual analysis of the content. Ensure all numbers are realistic (0-100 scale) and all text fields are specific to the content you're analyzing.
`;

      console.log('Attempting to call Vertex AI...');
      
      const result = await model.generateContent({
        contents: [{
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: contentType === 'image' ? 'image/jpeg' : 'video/mp4',
                data: imageBase64
              }
            }
          ]
        }],
        generationConfig: {
          temperature: 0,
          topK: 1,
          topP: 0.8,
          maxOutputTokens: 8192,
        },
      });

      console.log('Vertex AI call completed successfully');
      
      const response = result.response;
      const rawAnalysis = response.candidates?.[0]?.content?.parts?.[0]?.text || 'No analysis generated';
      
      console.log('Raw AI Response:', rawAnalysis);
      console.log('Response type:', typeof rawAnalysis);
      console.log('Response length:', rawAnalysis.length);
      
      // Check if the response looks like HTML (common error response format)
      if (rawAnalysis.trim().startsWith('<') || rawAnalysis.includes('<!DOCTYPE') || rawAnalysis.includes('<html>')) {
        console.error('Received HTML response instead of JSON:', rawAnalysis.substring(0, 500));
        throw new Error('Vertex AI returned an HTML error page instead of JSON. This usually indicates an authentication or quota issue.');
      }
      
      // Parse the AI response
      const parsedAnalysis = parseAIResponse(rawAnalysis);
      
      // Create the final analysis object with defaults
      const analysis: Partial<ContentAnalysis> = {
        id: `analysis_${Date.now()}_${userId}`,
        title: title || 'Untitled Content',
        contentType,
        createdAt: new Date(),
        rawAnalysis,
        
        // Core Analysis with defaults
        viralScore: parsedAnalysis.viralScore || 50,
        viralScoreLabel: parsedAnalysis.viralScoreLabel || getViralScoreLabel(parsedAnalysis.viralScore || 50),
        qualityMetrics: parsedAnalysis.qualityMetrics || {
          visualClarity: 70,
          lighting: 65,
          composition: 75,
          pacing: contentType === 'video' ? 70 : 0,
          hookStrength: 60,
          overall: 68
        },
        tone: parsedAnalysis.tone || 'Professional',
        
        // Audience & Platform
        suggestedAudience: parsedAnalysis.suggestedAudience || 'General social media users aged 18-35',
        recommendedPlatform: parsedAnalysis.recommendedPlatform || 'Instagram',
        
        // Content Suggestions
        captionOptions: parsedAnalysis.captionOptions || [
          { tone: 'funny', text: 'When you finally nail that perfect shot! 😍✨' },
          { tone: 'professional', text: 'Quality content that speaks for itself. Elevate your brand today.' },
          { tone: 'edgy', text: 'Not your average content. Ready to break the internet? 🔥' }
        ],
        hashtagSets: parsedAnalysis.hashtagSets || [
          { platform: 'TikTok', hashtags: ['#viral', '#trending', '#fyp'] },
          { platform: 'Instagram', hashtags: ['#content', '#quality', '#brand'] },
          { platform: 'Pinterest', hashtags: ['#inspiration', '#creative', '#design'] }
        ],
        
        // Improvement & Strategy
        improvementSuggestions: parsedAnalysis.improvementSuggestions || [
          'Add a stronger hook in the first 3 seconds',
          'Improve lighting for better visual clarity',
          'Include trending audio or music'
        ],
        trendAlignment: parsedAnalysis.trendAlignment || {
          trend: 'Authentic content creation',
          explanation: 'This content aligns with the current trend of authentic, unfiltered content',
          score: 75
        },
        
        // Detailed Breakdown
        strengths: parsedAnalysis.strengths || [
          'Good visual composition',
          'Clear subject focus',
          'Engaging content theme'
        ],
        weaknesses: parsedAnalysis.weaknesses || [
          'Could use better lighting',
          'Hook could be stronger'
        ],
        marketingStrategies: parsedAnalysis.marketingStrategies || [
          {
            title: 'Create Urgency',
            description: 'Use time-sensitive language to drive immediate action',
            implementation: 'Add phrases like "limited time" or "while supplies last" to your captions'
          },
          {
            title: 'User-Generated Content',
            description: 'Encourage customers to share their own content',
            implementation: 'Create a branded hashtag and offer incentives for user submissions'
          }
        ]
      };

      return {
        success: true,
        analysis,
        timestamp: new Date().toISOString(),
      };
    } catch (error: unknown) {
      console.error('Vertex AI analysis error:', error);
      
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : undefined;
      const errorName = error instanceof Error ? error.name : 'Error';
      
      console.error('Error details:', {
        message: errorMessage,
        stack: errorStack,
        name: errorName,
        fullError: error
      });
      
      // Log additional context for debugging
      console.error('Service account path:', path.join(process.cwd(), 'backend/config/service-account.json'));
      console.error('Project ID:', 'quickfyre98-467100');
      console.error('Location:', 'us-central1');
      
      // Create detailed error response for debugging
      const detailedError = {
        success: false,
        error: {
          name: errorName,
          message: errorMessage,
          stack: errorStack,
          timestamp: new Date().toISOString(),
          context: 'Vertex AI Content Analysis',
          // Include raw error for debugging
          raw: error instanceof Error ? {
            toString: error.toString(),
            constructor: error.constructor.name
          } : String(error)
        }
      };
      
      // More specific error messages
      if (errorMessage.includes('permission') || errorMessage.includes('403') || errorMessage.includes('Forbidden')) {
        throw new Error(`Permission Error: Permission denied accessing Vertex AI. Check your service account permissions and ensure the Vertex AI API is enabled. Error: ${errorMessage}`);
      }
      if (errorMessage.includes('quota') || errorMessage.includes('429')) {
        throw new Error(`Quota Exceeded: API quota exceeded. Try again later or check your quota limits. Error: ${errorMessage}`);
      }
      if (errorMessage.includes('not found') || errorMessage.includes('404')) {
        throw new Error(`Model Not Found: Vertex AI model not found. Check your project configuration and model availability. Error: ${errorMessage}`);
      }
      if (errorMessage.includes('JSON') || errorMessage.includes('HTML error page')) {
        throw new Error(`Response Format Error: The AI response was not valid JSON format. This usually indicates an authentication or configuration issue. Error: ${errorMessage}`);
      }
      if (errorMessage.includes('authentication') || errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
        throw new Error(`Authentication Error: Failed to authenticate with Vertex AI. Check your service account configuration. Error: ${errorMessage}`);
      }
      if (errorMessage.includes('ENOENT') || errorMessage.includes('service-account.json')) {
        throw new Error(`Service Account Error: Could not find or read the service account file. Check that backend/config/service-account.json exists and is readable. Error: ${errorMessage}`);
      }
      
      throw new Error(`Content Analysis Failed: ${errorMessage}. Please check your Vertex AI configuration and try again.`);
    }
  });

// Test procedure to check Vertex AI setup
export const testVertexAIProcedure = protectedProcedure
  .mutation(async () => {
    try {
      console.log('Testing Vertex AI connection...');
      
      const result = await model.generateContent({
        contents: [{
          role: 'user',
          parts: [{ text: 'Hello, please respond with just the word "success"' }]
        }]
      });
      
      const response = result.response;
      const text = response.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
      
      console.log('Vertex AI test response:', text);
      
      return {
        success: true,
        message: 'Vertex AI is working correctly',
        response: text
      };
    } catch (error: unknown) {
      console.error('Vertex AI test error:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : undefined;
      const errorName = error instanceof Error ? error.name : 'Error';
      
      const detailedError = {
        name: errorName,
        message: errorMessage,
        stack: errorStack,
        timestamp: new Date().toISOString(),
        context: 'Vertex AI Test Connection'
      };
      
      return {
        success: false,
        message: `Vertex AI Test Failed: ${errorMessage}. Details: ${JSON.stringify(detailedError, null, 2)}`,
        error: detailedError
      };
    }
  });

export default analyzeContentProcedure;