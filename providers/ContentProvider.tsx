import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import createContextHook from "@nkzw/create-context-hook";
import { useState, useEffect } from "react";
import { ContentAnalysis, ContentUpload } from "@/types/content";
import { SubscriptionTier } from "@/constants/subscription";
import { useAuth } from "./AuthProvider";
import { collection, addDoc, query, orderBy, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/config/firebase";
import { useAIAnalysis } from "@/hooks/useAIAnalysis";

// Convert image URI to base64
const convertToBase64 = async (uri: string): Promise<string> => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        // Remove the data:image/jpeg;base64, prefix
        const base64Data = base64.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error converting to base64:', error);
    throw error;
  }
};

export const [ContentProvider, useContent] = createContextHook(() => {
  const { user, userProfile, updateUserProfile } = useAuth();
  const { analyzeContent: analyzeWithAI } = useAIAnalysis();
  const queryClient = useQueryClient();
  const [currentSubscription, setCurrentSubscription] = useState<SubscriptionTier>("free");
  const [contentItems, setContentItems] = useState<ContentAnalysis[]>([]);
  const [currentContent, setCurrentContent] = useState<ContentAnalysis | null>(null);

  // Load content from Firestore for authenticated users, fallback to local storage
  const contentQuery = useQuery({
    queryKey: ["content", user?.uid],
    queryFn: async () => {
      if (user) {
        // Load from Firestore for authenticated users
        try {
          const q = query(
            collection(db, 'users', user.uid, 'content'),
            orderBy('createdAt', 'desc')
          );
          
          // Use getDocs instead of onSnapshot for initial load
          const { getDocs } = await import('firebase/firestore');
          const snapshot = await getDocs(q);
          
          const items = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate() || new Date()
          })) as ContentAnalysis[];
          
          return items;
        } catch (error) {
          console.error('Error loading content from Firestore:', error);
          // Fallback to local storage if Firestore fails
          const stored = await AsyncStorage.getItem("content");
          return stored ? JSON.parse(stored) : [];
        }
      } else {
        // Fallback to local storage for non-authenticated users
        const stored = await AsyncStorage.getItem("content");
        return stored ? JSON.parse(stored) : [];
      }
    },
    enabled: true, // Always enabled
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });

  // Load subscription from storage
  const subscriptionQuery = useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem("subscription");
      return stored ? JSON.parse(stored) : "free";
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });

  // Save content to Firestore or local storage
  const saveContentMutation = useMutation({
    mutationFn: async (content: ContentAnalysis) => {
      if (user) {
        // Save to Firestore for authenticated users
        const docRef = await addDoc(collection(db, 'users', user.uid, 'content'), {
          ...content,
          createdAt: new Date()
        });
        
        // Update user's content count
        if (userProfile) {
          await updateUserProfile({ contentCount: userProfile.contentCount + 1 });
        }
        
        return { ...content, id: docRef.id };
      } else {
        // Save to local storage for non-authenticated users
        const stored = await AsyncStorage.getItem("content");
        const items = stored ? JSON.parse(stored) : [];
        const updated = [content, ...items];
        await AsyncStorage.setItem("content", JSON.stringify(updated));
        return content;
      }
    }
  });

  // Upload image to Firebase Storage
  const uploadImageMutation = useMutation({
    mutationFn: async (uri: string) => {
      if (!user) return uri; // Return original URI for non-authenticated users
      
      const response = await fetch(uri);
      const blob = await response.blob();
      const filename = `content/${user.uid}/${Date.now()}.jpg`;
      const storageRef = ref(storage, filename);
      
      await uploadBytes(storageRef, blob);
      return await getDownloadURL(storageRef);
    }
  });

  // Analyze content mutation
  const analyzeContentMutation = useMutation({
    mutationFn: async (content: ContentUpload) => {
      try {
        // Convert image to base64 for AI analysis
        const imageBase64 = await convertToBase64(content.uri);
        
        // Analyze content with Vertex AI
        const aiResult = await analyzeWithAI({
          imageBase64,
          contentType: content.type,
          title: content.title
        });
        
        // Upload image to Firebase Storage if user is authenticated
        let imageUri = content.uri;
        if (user && content.uri) {
          imageUri = await uploadImageMutation.mutateAsync(content.uri);
        }
        
        // Create the final analysis object
        const analysis: ContentAnalysis = {
          ...aiResult.analysis,
          id: aiResult.analysis.id || Math.random().toString(36).substring(2, 9),
          imageUri,
          createdAt: new Date(),
        } as ContentAnalysis;
        
        // Save to Firestore or local storage
        return await saveContentMutation.mutateAsync(analysis);
      } catch (error) {
        console.error('Content analysis error:', error);
        // Re-throw the original error to preserve HTML formatting
        throw error;
      }
    },
    onSuccess: (result) => {
      setCurrentContent(result);
      queryClient.invalidateQueries({ queryKey: ["content", user?.uid] });
    }
  });

  // Set up real-time listener for content updates (only after initial load)
  useEffect(() => {
    if (!user || contentQuery.isLoading) return;

    const q = query(
      collection(db, 'users', user.uid, 'content'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date()
        })) as ContentAnalysis[];
        setContentItems(items);
        
        // Update the query cache
        queryClient.setQueryData(["content", user.uid], items);
      },
      (error) => {
        console.error('Error in content listener:', error);
        // Fallback to cached data if listener fails
        if (contentQuery.data) {
          setContentItems(contentQuery.data as ContentAnalysis[]);
        }
      }
    );

    return () => unsubscribe();
  }, [user, queryClient, contentQuery.isLoading]);

  // Load initial data
  useEffect(() => {
    if (contentQuery.data) {
      setContentItems(contentQuery.data as ContentAnalysis[]);
    }
    if (subscriptionQuery.data) {
      setCurrentSubscription(subscriptionQuery.data as SubscriptionTier);
    }
    // Sync subscription with user profile
    if (userProfile?.subscription) {
      setCurrentSubscription(userProfile.subscription);
    }
  }, [contentQuery.data, subscriptionQuery.data, userProfile]);

  // Update subscription
  const updateSubscription = async (tier: SubscriptionTier) => {
    setCurrentSubscription(tier);
    
    if (user && userProfile) {
      // Update in Firestore for authenticated users
      await updateUserProfile({ subscription: tier });
    } else {
      // Update in local storage for non-authenticated users
      await AsyncStorage.setItem("subscription", JSON.stringify(tier));
    }
  };

  // Upload and analyze content
  const uploadContent = async (content: ContentUpload) => {
    try {
      return await analyzeContentMutation.mutateAsync(content);
    } catch (error) {
      console.error('Upload content error:', error);
      throw error;
    }
  };

  return {
    contentItems,
    currentContent,
    currentSubscription,
    isLoading: contentQuery.isLoading || analyzeContentMutation.isPending,
    uploadContent,
    updateSubscription,
    setCurrentContent,
    error: analyzeContentMutation.error
  };
});