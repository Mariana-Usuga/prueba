import React, { useState, useEffect, useCallback, useMemo } from "react";
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, Switch, Alert, Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { Image as ImageIcon, Video, Upload as UploadIcon, TestTube } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "@/constants/colors";
import GradientButton from "@/components/GradientButton";
import { useContent } from "@/providers/ContentProvider";
import { ContentType } from "@/types/content";
import LoadingIndicator from "@/components/LoadingIndicator";
import ErrorDisplay from "@/components/ErrorDisplay";
import { trpc } from "@/lib/trpc";

export default function UploadScreen() {
  const router = useRouter();
  const { uploadContent, isLoading, error } = useContent();
  const [selectedType, setSelectedType] = useState<ContentType>("image");
  const [productTitle, setProductTitle] = useState("");
  const [runABTest, setRunABTest] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);
  
  const testVertexAI = trpc.ai.testVertexAI.useMutation();
  
  const memoizedGradientColors = useMemo(() => [colors.gradientStart, colors.gradientEnd] as const, []);
  
  const handleImageTypeSelect = useCallback(() => setSelectedType("image"), []);
  const handleVideoTypeSelect = useCallback(() => setSelectedType("video"), []);
  const handleABTestToggle = useCallback((value: boolean) => setRunABTest(value), []);

  // Request media library permissions on component mount
  useEffect(() => {
    let isMounted = true;
    
    const requestPermissions = async () => {
      if (Platform.OS !== 'web') {
        try {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (isMounted) {
            setHasPermission(status === 'granted');
          }
        } catch (error) {
          console.error('Error requesting permissions:', error);
          if (isMounted) {
            setHasPermission(false);
          }
        }
      } else {
        // Web doesn't need explicit permissions
        if (isMounted) {
          setHasPermission(true);
        }
      }
    };
    
    requestPermissions();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const pickMedia = useCallback(async () => {
    try {
      // Check permissions first
      if (Platform.OS !== 'web' && !hasPermission) {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Permission Denied',
            'We need access to your photo library to upload content. Please enable permissions in your device settings.',
            [{ text: 'OK' }]
          );
          return;
        }
        setHasPermission(true);
      }

      const mediaType = selectedType === "image" 
        ? ImagePicker.MediaTypeOptions.Images 
        : ImagePicker.MediaTypeOptions.Videos;
      
      console.log('Launching image picker with type:', selectedType);
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: mediaType,
        allowsEditing: true,
        quality: selectedType === "image" ? 0.8 : 1, // Compress images slightly
        videoMaxDuration: 60, // Limit video duration to 60 seconds
      });

      console.log('Image picker result:', result);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        console.log('Selected asset:', asset);
        
        await uploadContent({
          uri: asset.uri,
          type: selectedType,
          title: productTitle || "Untitled Content",
        });
        
        // Navigate to insights immediately after upload starts
        router.push("/insights");
      } else {
        console.log('Image picker was canceled or no assets selected');
      }
    } catch (error) {
      console.error('Error picking media:', error);
      Alert.alert(
        'Error',
        'Failed to select media. Please try again.',
        [{ text: 'OK' }]
      );
    }
  }, [selectedType, hasPermission, productTitle, uploadContent, router]);

  const handleTestVertexAI = useCallback(async () => {
    try {
      setTestResult(null);
      const result = await testVertexAI.mutateAsync();
      if (result.success) {
        setTestResult(`<div style="color: green; font-weight: bold;">✅ Vertex AI Test Successful!</div><p><strong>Response:</strong> ${result.response}</p><p><strong>Message:</strong> ${result.message}</p>`);
      } else {
        setTestResult(result.message || 'Test failed');
      }
    } catch (error) {
      console.error('Test error:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      setTestResult(`<div style="color: red; font-weight: bold;">❌ Test Failed</div><p>${errorMessage}</p>`);
    }
  }, [testVertexAI]);

  const clearTestResult = useCallback(() => {
    setTestResult(null);
  }, []);
  
  if (isLoading) {
    return <LoadingIndicator />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <LinearGradient
        colors={memoizedGradientColors}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.headerTitle}>Upload Content</Text>
        <Text style={styles.headerSubtitle}>
          Get AI-powered insights for your product content
        </Text>
      </LinearGradient>

      <View style={styles.optionsContainer}>
        <Text style={styles.sectionTitle}>Select Content Type</Text>
        
        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[
              styles.typeOption,
              selectedType === "image" && styles.selectedType,
            ]}
            onPress={handleImageTypeSelect}
          >
            <View
              style={[
                styles.typeIconContainer,
                selectedType === "image" && styles.selectedIconContainer,
              ]}
            >
              <ImageIcon
                size={24}
                color={selectedType === "image" ? "#FFFFFF" : colors.text}
              />
            </View>
            <Text
              style={[
                styles.typeText,
                selectedType === "image" && styles.selectedTypeText,
              ]}
            >
              Image
            </Text>
            <Text style={styles.typeDescription}>
              Product photos, lifestyle shots, etc.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeOption,
              selectedType === "video" && styles.selectedType,
            ]}
            onPress={handleVideoTypeSelect}
          >
            <View
              style={[
                styles.typeIconContainer,
                selectedType === "video" && styles.selectedIconContainer,
              ]}
            >
              <Video
                size={24}
                color={selectedType === "video" ? "#FFFFFF" : colors.text}
              />
            </View>
            <Text
              style={[
                styles.typeText,
                selectedType === "video" && styles.selectedTypeText,
              ]}
            >
              Video
            </Text>
            <Text style={styles.typeDescription}>
              Product demos, tutorials, reviews, etc.
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Product Title (Optional)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter product name or description..."
            placeholderTextColor={colors.textSecondary}
            value={productTitle}
            onChangeText={setProductTitle}
            multiline
            numberOfLines={2}
          />
        </View>

        <View style={styles.abTestSection}>
          <View style={styles.abTestHeader}>
            <TestTube size={20} color={colors.primary} />
            <Text style={styles.abTestTitle}>Run A/B Test</Text>
            <Switch
              value={runABTest}
              onValueChange={handleABTestToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={runABTest ? "#FFFFFF" : colors.textSecondary}
            />
          </View>
          <Text style={styles.abTestDescription}>
            Generate two content variations and get AI recommendations on which performs better.
          </Text>
        </View>

        <View style={styles.uploadSection}>
          <Text style={styles.uploadTitle}>Ready to analyze your content?</Text>
          <Text style={styles.uploadDescription}>
            Our AI will analyze your {selectedType} and provide detailed insights to help
            improve your content performance.
          </Text>
          
          <GradientButton
            title={`Upload ${selectedType === "image" ? "Image" : "Video"}`}
            onPress={pickMedia}
            style={styles.uploadButton}
            icon={<UploadIcon size={20} color="#FFFFFF" />}
          />
          
          <View style={styles.testButtonContainer}>
            <TouchableOpacity 
              style={styles.testButton}
              onPress={handleTestVertexAI}
              disabled={testVertexAI.isPending}
            >
              <TestTube size={16} color={colors.primary} />
              <Text style={styles.testButtonText}>
                {testVertexAI.isPending ? 'Testing...' : 'Test Vertex AI Connection'}
              </Text>
            </TouchableOpacity>
            
            {testResult && (
              <TouchableOpacity 
                style={styles.clearButton}
                onPress={clearTestResult}
              >
                <Text style={styles.clearButtonText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
        
        {(error || testResult) && (
          <View style={styles.errorSection}>
            {error && (
              <ErrorDisplay 
                error={error instanceof Error ? error.message : String(error)} 
                style={styles.errorDisplay}
              />
            )}
            {testResult && (
              <ErrorDisplay 
                error={testResult} 
                style={styles.errorDisplay}
              />
            )}
          </View>
        )}
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>What You&apos;ll Get</Text>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoItemTitle}>Viral Score</Text>
          <Text style={styles.infoItemDescription}>
            See how likely your content is to go viral
          </Text>
        </View>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoItemTitle}>Quality Analysis</Text>
          <Text style={styles.infoItemDescription}>
            Get detailed feedback on image quality, composition, and more
          </Text>
        </View>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoItemTitle}>Platform Recommendations</Text>
          <Text style={styles.infoItemDescription}>
            Learn which platforms your content will perform best on
          </Text>
        </View>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoItemTitle}>Captions & Hashtags</Text>
          <Text style={styles.infoItemDescription}>
            Get AI-generated captions and hashtag suggestions
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  header: {
    padding: 24,
    paddingTop: 40,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
  },
  optionsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 16,
  },
  typeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  typeOption: {
    width: "48%",
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedType: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  typeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  selectedIconContainer: {
    backgroundColor: colors.primary,
  },
  typeText: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  selectedTypeText: {
    color: colors.primary,
  },
  typeDescription: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  inputSection: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 60,
    textAlignVertical: "top",
  },
  abTestSection: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  abTestHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  abTestTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    flex: 1,
    marginLeft: 8,
  },
  abTestDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  uploadSection: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  uploadDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 20,
  },
  uploadButton: {
    width: "80%",
  },
  infoContainer: {
    padding: 20,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 16,
  },
  infoItem: {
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
  infoItemTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  infoItemDescription: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  testButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: 'transparent',
    flex: 1,
  },
  testButtonText: {
    fontSize: 14,
    color: colors.primary,
    marginLeft: 8,
    fontWeight: '500',
  },
  errorSection: {
    marginTop: 16,
  },
  errorDisplay: {
    marginBottom: 12,
  },
  clearButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.danger,
  },
  clearButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
});