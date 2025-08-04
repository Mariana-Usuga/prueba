import { trpc } from '@/lib/trpc';
import type { ContentType, ContentAnalysis } from '@/types/content';

export interface AnalysisRequest {
  imageBase64: string;
  contentType: ContentType;
  title?: string;
}

export interface AnalysisResponse {
  success: boolean;
  analysis: Partial<ContentAnalysis>;
  timestamp: string;
}

export const useAIAnalysis = () => {
  const analyzeContentMutation = trpc.ai.analyzeContent.useMutation();

  const analyzeContent = async (request: AnalysisRequest): Promise<AnalysisResponse> => {
    try {
      const result = await analyzeContentMutation.mutateAsync(request);
      return result as AnalysisResponse;
    } catch (error) {
      console.error('AI Analysis error:', error);
      throw error;
    }
  };

  return {
    analyzeContent,
    isLoading: analyzeContentMutation.isPending,
    error: analyzeContentMutation.error,
    reset: analyzeContentMutation.reset,
  };
};