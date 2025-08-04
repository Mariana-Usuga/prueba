import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Modal,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { BlurView } from "expo-blur";
import * as ImagePicker from "expo-image-picker";
import { X, Image as ImageIcon, Video } from "lucide-react-native";
import colors from "@/constants/colors";
import GradientButton from "./GradientButton";
import { useContent } from "@/providers/ContentProvider";
import { ContentType } from "@/types/content";
import ErrorDisplay from "./ErrorDisplay";

interface UploadModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function UploadModal({ visible, onClose }: UploadModalProps) {
  const [title, setTitle] = useState("");
  const [selectedType, setSelectedType] = useState<ContentType>("image");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { uploadContent, isLoading } = useContent();

  // Request media library permissions when modal opens
  useEffect(() => {
    if (visible) {
      (async () => {
        if (Platform.OS !== 'web') {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          setHasPermission(status === 'granted');
        } else {
          setHasPermission(true);
        }
      })();
    }
  }, [visible]);

  const pickImage = async () => {
    try {
      // Check permissions first
      if (Platform.OS !== 'web' && !hasPermission) {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Permission Denied',
            'We need access to your photo library to upload content.',
            [{ text: 'OK' }]
          );
          return;
        }
        setHasPermission(true);
      }

      console.log('Launching image picker with type:', selectedType);
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: selectedType === "image" 
          ? ImagePicker.MediaTypeOptions.Images 
          : ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: selectedType === "image" ? 0.8 : 1,
        videoMaxDuration: 60,
      });

      console.log('Image picker result:', result);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
        console.log('Selected image URI:', result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select media. Please try again.');
    }
  };

  const handleUpload = async () => {
    if (imageUri) {
      try {
        setError(null);
        await uploadContent({
          uri: imageUri,
          type: selectedType,
          title: title.trim() || "Untitled Content",
        });
        resetForm();
        onClose();
      } catch (err) {
        console.error('Upload error:', err);
        const errorMessage = err instanceof Error ? err.message : String(err);
        setError(errorMessage);
      }
    }
  };

  const resetForm = () => {
    setTitle("");
    setImageUri(null);
    setSelectedType("image");
    setHasPermission(null);
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const renderContent = () => (
    <View style={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Upload Content</Text>
        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
          <X size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.typeSelector}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            selectedType === "image" && styles.selectedTypeButton,
          ]}
          onPress={() => setSelectedType("image")}
        >
          <ImageIcon
            size={20}
            color={selectedType === "image" ? "#FFFFFF" : colors.text}
          />
          <Text
            style={[
              styles.typeText,
              selectedType === "image" && styles.selectedTypeText,
            ]}
          >
            Image
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.typeButton,
            selectedType === "video" && styles.selectedTypeButton,
          ]}
          onPress={() => setSelectedType("video")}
        >
          <Video
            size={20}
            color={selectedType === "video" ? "#FFFFFF" : colors.text}
          />
          <Text
            style={[
              styles.typeText,
              selectedType === "video" && styles.selectedTypeText,
            ]}
          >
            Video
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Product title or description (optional)"
        value={title}
        onChangeText={setTitle}
        placeholderTextColor={colors.textSecondary}
      />

      <TouchableOpacity style={styles.uploadArea} onPress={pickImage}>
        {imageUri ? (
          <View style={styles.previewContainer}>
            <Text style={styles.previewText}>Content selected</Text>
            <Text style={styles.previewSubtext}>Tap to change</Text>
          </View>
        ) : (
          <View style={styles.uploadPrompt}>
            <View style={styles.iconContainer}>
              {selectedType === "image" ? (
                <ImageIcon size={24} color={colors.primary} />
              ) : (
                <Video size={24} color={colors.primary} />
              )}
            </View>
            <Text style={styles.uploadText}>
              Tap to select a {selectedType}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {error && (
        <ErrorDisplay 
          error={error} 
          style={styles.errorContainer}
          onRetry={() => setError(null)}
          title="Upload Failed"
          showDiagnostics={true}
        />
      )}

      <GradientButton
        title="Analyze Content"
        onPress={handleUpload}
        disabled={!imageUri || isLoading}
        loading={isLoading}
        style={styles.button}
      />
    </View>
  );

  if (Platform.OS === "ios") {
    return (
      <Modal
        visible={visible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleClose}
      >
        <BlurView intensity={80} style={styles.blurContainer} tint="light">
          <View style={styles.modalContainer}>{renderContent()}</View>
        </BlurView>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>{renderContent()}</View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  blurContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    maxWidth: 400,
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: "hidden",
  },
  contentContainer: {
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  typeSelector: {
    flexDirection: "row",
    marginBottom: 20,
  },
  typeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: colors.background,
  },
  selectedTypeButton: {
    backgroundColor: colors.primary,
  },
  typeText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.text,
  },
  selectedTypeText: {
    color: "#FFFFFF",
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
    color: colors.text,
  },
  uploadArea: {
    height: 150,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: "dashed",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: colors.background,
  },
  uploadPrompt: {
    alignItems: "center",
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(108, 92, 231, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  uploadText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  previewContainer: {
    alignItems: "center",
  },
  previewText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
    marginBottom: 4,
  },
  previewSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  button: {
    marginTop: 10,
  },
  errorContainer: {
    marginBottom: 16,
  },
});