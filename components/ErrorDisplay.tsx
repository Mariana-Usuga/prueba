import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { AlertCircle, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react-native';
import colors from '@/constants/colors';
import { trpc } from '@/lib/trpc';

interface ErrorDisplayProps {
  error: string | Error;
  style?: any;
  onRetry?: () => void;
  title?: string;
  showDiagnostics?: boolean;
}

export default function ErrorDisplay({ 
  error, 
  style, 
  onRetry, 
  title = 'Something went wrong',
  showDiagnostics = false 
}: ErrorDisplayProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showVertexTest, setShowVertexTest] = useState(false);
  const testVertexAI = trpc.ai.testVertexAI.useMutation();

  const errorMessage = typeof error === 'string' ? error : error.message;
  const errorStack = typeof error === 'object' && error.stack ? error.stack : undefined;
  const errorName = typeof error === 'object' && error.name ? error.name : 'Error';

  const handleTestVertexAI = async () => {
    try {
      await testVertexAI.mutateAsync();
    } catch (err) {
      console.error('Vertex AI test failed:', err);
    }
  };

  const isVertexAIError = errorMessage.includes('Vertex') || 
                         errorMessage.includes('JSON Parse') || 
                         errorMessage.includes('Permission') ||
                         errorMessage.includes('Authentication') ||
                         errorMessage.includes('Content Analysis Failed');

  return (
    <ScrollView style={[styles.container, style]} contentContainerStyle={styles.contentContainer}>
      <AlertCircle size={48} color={colors.danger} style={styles.icon} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{errorMessage}</Text>
      
      {onRetry && (
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <RefreshCw size={16} color="#ffffff" style={styles.retryIcon} />
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      )}

      {showDiagnostics && isVertexAIError && (
        <View style={styles.diagnosticsContainer}>
          <TouchableOpacity 
            style={styles.diagnosticsButton} 
            onPress={() => setShowVertexTest(!showVertexTest)}
          >
            <Text style={styles.diagnosticsButtonText}>Test Vertex AI Connection</Text>
            {showVertexTest ? <ChevronUp size={16} color={colors.textSecondary} /> : <ChevronDown size={16} color={colors.textSecondary} />}
          </TouchableOpacity>
          
          {showVertexTest && (
            <View style={styles.testContainer}>
              <TouchableOpacity 
                style={[styles.testButton, testVertexAI.isPending && styles.testButtonDisabled]} 
                onPress={handleTestVertexAI}
                disabled={testVertexAI.isPending}
              >
                <Text style={styles.testButtonText}>
                  {testVertexAI.isPending ? 'Testing...' : 'Run Test'}
                </Text>
              </TouchableOpacity>
              
              {testVertexAI.data && (
                <View style={[styles.testResult, testVertexAI.data.success ? styles.testSuccess : styles.testError]}>
                  <Text style={styles.testResultText}>
                    {testVertexAI.data.success ? '✅ Test Passed' : '❌ Test Failed'}
                  </Text>
                  <Text style={styles.testResultMessage}>{testVertexAI.data.message}</Text>
                </View>
              )}
              
              {testVertexAI.error && (
                <View style={[styles.testResult, styles.testError]}>
                  <Text style={styles.testResultText}>❌ Test Failed</Text>
                  <Text style={styles.testResultMessage}>{testVertexAI.error.message}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      )}

      <TouchableOpacity 
        style={styles.detailsButton} 
        onPress={() => setShowDetails(!showDetails)}
      >
        <Text style={styles.detailsButtonText}>Technical Details</Text>
        {showDetails ? <ChevronUp size={16} color={colors.textSecondary} /> : <ChevronDown size={16} color={colors.textSecondary} />}
      </TouchableOpacity>
      
      {showDetails && (
        <View style={styles.detailsContainer}>
          <Text style={styles.detailsText}>Error: {errorName}</Text>
          <Text style={styles.detailsText}>Message: {errorMessage}</Text>
          {errorStack && (
            <Text style={styles.stackText}>Stack: {errorStack}</Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    minHeight: '100%',
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
  },
  retryIcon: {
    marginRight: 8,
  },
  retryText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  diagnosticsContainer: {
    width: '100%',
    marginBottom: 16,
  },
  diagnosticsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  diagnosticsButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  testContainer: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  testButton: {
    backgroundColor: colors.success,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 12,
  },
  testButtonDisabled: {
    backgroundColor: colors.textSecondary,
  },
  testButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  testResult: {
    padding: 12,
    borderRadius: 6,
    marginTop: 8,
  },
  testSuccess: {
    backgroundColor: '#d1fae5',
    borderColor: colors.success,
    borderWidth: 1,
  },
  testError: {
    backgroundColor: '#fee2e2',
    borderColor: colors.danger,
    borderWidth: 1,
  },
  testResultText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    color: colors.text,
  },
  testResultMessage: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    width: '100%',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailsButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  detailsContainer: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
  },
  detailsText: {
    fontSize: 12,
    color: colors.text,
    marginBottom: 8,
    fontFamily: 'monospace',
  },
  stackText: {
    fontSize: 10,
    color: colors.textSecondary,
    fontFamily: 'monospace',
    marginTop: 8,
  },
});