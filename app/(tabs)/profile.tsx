import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, TextInput, Modal, ActivityIndicator, RefreshControl, Image } from 'react-native';
import { useAuth } from '@/providers/AuthProvider';
import { useUserProfile } from '@/hooks/useUserProfile';
import { trpc } from '@/lib/trpc';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Crown, LogOut, Settings, Shield, Edit3, Camera, BarChart3, Calendar, TrendingUp, Star, Target, Zap, Award, TestTube } from 'lucide-react-native';
import LoadingIndicator from '@/components/LoadingIndicator';

export default function ProfileScreen() {
  const { user, userProfile, logout, loading } = useAuth();
  const { profile: backendProfile, updateProfile, isUpdating, refetch: refetchProfile } = useUserProfile();
  const { data: userStats, isLoading: statsLoading, refetch: refetchStats } = trpc.user.getStats.useQuery(undefined, {
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    enabled: !!user, // Only fetch when user is available
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  // Mark initial load as complete after first successful data fetch
  useEffect(() => {
    if ((userStats || !user) && initialLoad) {
      setInitialLoad(false);
    }
  }, [userStats, user, initialLoad]);
  
  const testVertexAIMutation = trpc.ai.testVertexAI.useMutation({
    onSuccess: (data) => {
      Alert.alert(
        'Vertex AI Test Result', 
        `Success: ${data.success}\nMessage: ${data.message}\nResponse: ${data.response}`
      );
    },
    onError: (error) => {
      Alert.alert('Vertex AI Test Failed', error.message);
    },
  });

  const stats = useMemo(() => userStats || {
    totalAnalyses: 0,
    avgViralScore: 0,
    topPlatform: 'TikTok',
    contentThisMonth: 0,
    recentAnalyses: []
  }, [userStats]);

  const profileData = useMemo(() => {
    const displayName = userProfile?.displayName || 
      (backendProfile && 'displayName' in backendProfile ? backendProfile.displayName : '') || 
      user?.displayName || 'User';
    const email = userProfile?.email || 
      (backendProfile && 'email' in backendProfile ? backendProfile.email : '') || 
      user?.email || '';
    const photoURL = userProfile?.photoURL || 
      (backendProfile && 'photoURL' in backendProfile ? backendProfile.photoURL : '') || 
      user?.photoURL || null;
    const subscription = userProfile?.subscription || 'free';
    const contentCount = userProfile?.contentCount || stats.totalAnalyses;
    const memberSince = userProfile?.createdAt ? new Date(userProfile.createdAt) : 
      (backendProfile && 'createdAt' in backendProfile ? new Date(backendProfile.createdAt) : new Date());
    
    return { displayName, email, photoURL, subscription, contentCount, memberSince };
  }, [userProfile, backendProfile, user, stats.totalAnalyses]);

  const getViralScoreColor = useCallback((score: number) => {
    if (score >= 80) return '#10B981'; // Green
    if (score >= 60) return '#F59E0B'; // Yellow
    if (score >= 40) return '#EF4444'; // Red
    return '#6B7280'; // Gray
  }, []);

  const getViralScoreLabel = useCallback((score: number) => {
    if (score >= 80) return 'Super Viral';
    if (score >= 60) return 'Good Potential';
    if (score >= 40) return 'Needs Work';
    return 'Poor';
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refetchProfile(),
        refetchStats()
      ]);
    } catch (error) {
      console.error('Error refreshing profile:', error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchProfile, refetchStats]);

  const handleLogout = useCallback(() => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              router.replace('/auth/login');
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          }
        }
      ]
    );
  }, [logout]);

  const handleEditProfile = useCallback(() => {
    const currentName = userProfile?.displayName || 
      (backendProfile && 'displayName' in backendProfile ? backendProfile.displayName : '') || 
      user?.displayName || '';
    setEditDisplayName(currentName);
    setEditModalVisible(true);
  }, [userProfile, backendProfile, user]);

  const handleSaveProfile = useCallback(async () => {
    if (!editDisplayName.trim()) {
      Alert.alert('Error', 'Display name cannot be empty');
      return;
    }

    try {
      await updateProfile({ displayName: editDisplayName.trim() });
      setEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    }
  }, [editDisplayName, updateProfile]);

  const handleUpgradeToPro = useCallback(() => {
    Alert.alert(
      'Upgrade to Pro',
      'Get unlimited content analysis, advanced insights, and priority support!',
      [
        { text: 'Maybe Later', style: 'cancel' },
        { text: 'Upgrade Now', onPress: () => {
          // TODO: Implement subscription flow
          Alert.alert('Coming Soon', 'Subscription feature will be available soon!');
        }}
      ]
    );
  }, []);

  if (loading || (!user && initialLoad)) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingIndicator />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingIndicator />
        <Text style={styles.loadingText}>Please sign in to view your profile</Text>
      </View>
    );
  }
  
  // Show loading only on initial load when both user and stats are loading
  if (statsLoading && !userStats && !!user) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingIndicator message="Loading your profile..." />
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#667eea']}
          tintColor="#667eea"
        />
      }
    >
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.header}
      >
        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {profileData.photoURL ? (
                <Image 
                  source={{ uri: profileData.photoURL }} 
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <User size={40} color="white" />
              )}
            </View>
            <TouchableOpacity 
              style={styles.editAvatarButton}
              onPress={() => router.push('/settings/account')}
            >
              <Camera size={16} color="white" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.nameContainer}>
            <Text style={styles.name}>{profileData.displayName}</Text>
            <TouchableOpacity onPress={handleEditProfile} style={styles.editNameButton}>
              <Edit3 size={16} color="rgba(255, 255, 255, 0.8)" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.email}>{profileData.email}</Text>
          
          <View style={styles.subscriptionBadge}>
            <Crown size={16} color={profileData.subscription === 'pro' ? '#FFD700' : '#666'} />
            <Text style={[
              styles.subscriptionText,
              { color: profileData.subscription === 'pro' ? '#FFD700' : '#666' }
            ]}>
              {profileData.subscription.toUpperCase()}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <BarChart3 size={20} color="#667eea" />
            <Text style={styles.statNumber}>{profileData.contentCount}</Text>
            <Text style={styles.statLabel}>Content Analyzed</Text>
          </View>
          <View style={styles.statItem}>
            <TrendingUp size={20} color="#667eea" />
            <Text style={styles.statNumber}>{stats.avgViralScore}%</Text>
            <Text style={styles.statLabel}>Avg Viral Score</Text>
          </View>
          <View style={styles.statItem}>
            <Calendar size={20} color="#667eea" />
            <Text style={styles.statNumber}>
              {profileData.memberSince.toLocaleDateString('en-US', { 
                month: 'short', 
                year: 'numeric' 
              })}
            </Text>
            <Text style={styles.statLabel}>Member Since</Text>
          </View>
        </View>

        <View style={styles.additionalStatsContainer}>
          <View style={styles.additionalStatItem}>
            <Zap size={16} color="#667eea" />
            <Text style={styles.additionalStatNumber}>{stats.contentThisMonth}</Text>
            <Text style={styles.additionalStatLabel}>This Month</Text>
          </View>
          <View style={styles.additionalStatItem}>
            <Target size={16} color="#667eea" />
            <Text style={styles.additionalStatNumber}>{stats.topPlatform}</Text>
            <Text style={styles.additionalStatLabel}>Top Platform</Text>
          </View>
        </View>

        {stats.recentAnalyses && stats.recentAnalyses.length > 0 && (
          <View style={styles.recentAnalysesContainer}>
            <Text style={styles.sectionTitle}>Recent Analyses</Text>
            {stats.recentAnalyses.slice(0, 3).map((analysis, index) => (
              <View key={analysis.id || index} style={styles.analysisItem}>
                <View style={styles.analysisInfo}>
                  <View style={styles.analysisHeader}>
                    <View style={[
                      styles.viralScoreBadge,
                      { backgroundColor: getViralScoreColor(analysis.viralScore || 0) }
                    ]}>
                      <Text style={styles.viralScoreText}>{analysis.viralScore || 0}%</Text>
                    </View>
                    <Text style={styles.viralScoreLabel}>
                      {getViralScoreLabel(analysis.viralScore || 0)}
                    </Text>
                  </View>
                  <View style={styles.analysisDetails}>
                    <Text style={styles.platformText}>📱 {analysis.recommendedPlatform || 'TikTok'}</Text>
                    <Text style={styles.dateText}>
                      {analysis.createdAt ? new Date(analysis.createdAt.seconds * 1000).toLocaleDateString() : 'Recent'}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.achievementsContainer}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.achievementsList}>
            <View style={[
              styles.achievementItem,
              { opacity: stats.totalAnalyses >= 1 ? 1 : 0.5 }
            ]}>
              <Star size={20} color={stats.totalAnalyses >= 1 ? '#FFD700' : '#ccc'} />
              <Text style={styles.achievementText}>First Analysis</Text>
            </View>
            <View style={[
              styles.achievementItem,
              { opacity: stats.totalAnalyses >= 10 ? 1 : 0.5 }
            ]}>
              <Award size={20} color={stats.totalAnalyses >= 10 ? '#FFD700' : '#ccc'} />
              <Text style={styles.achievementText}>Content Creator</Text>
            </View>
            <View style={[
              styles.achievementItem,
              { opacity: stats.avgViralScore >= 70 ? 1 : 0.5 }
            ]}>
              <TrendingUp size={20} color={stats.avgViralScore >= 70 ? '#FFD700' : '#ccc'} />
              <Text style={styles.achievementText}>Viral Master</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuSection}>
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => router.push('/settings/account')}
          >
            <Settings size={24} color="#667eea" />
            <Text style={styles.menuText}>Account Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Shield size={24} color="#667eea" />
            <Text style={styles.menuText}>Privacy & Security</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => testVertexAIMutation.mutate()}
            disabled={testVertexAIMutation.isPending}
          >
            <TestTube size={24} color="#667eea" />
            <Text style={styles.menuText}>
              {testVertexAIMutation.isPending ? 'Testing Vertex AI...' : 'Test Vertex AI'}
            </Text>
          </TouchableOpacity>

          {profileData.subscription === 'free' && (
            <TouchableOpacity style={[styles.menuItem, styles.upgradeItem]} onPress={handleUpgradeToPro}>
              <Crown size={24} color="#FFD700" />
              <View style={styles.upgradeContent}>
                <Text style={[styles.menuText, styles.upgradeText]}>Upgrade to Pro</Text>
                <Text style={styles.upgradeSubtext}>Unlimited analysis & insights</Text>
              </View>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <LogOut size={24} color="#ff4757" />
            <Text style={[styles.menuText, { color: '#ff4757' }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={editModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Display Name</Text>
              <TextInput
                style={styles.textInput}
                value={editDisplayName}
                onChangeText={setEditDisplayName}
                placeholder="Enter your display name"
                autoCapitalize="words"
              />
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]} 
                onPress={handleSaveProfile}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.saveButtonText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  profileInfo: {
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  editNameButton: {
    padding: 4,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 16,
  },
  subscriptionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  subscriptionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  menuSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 16,
  },
  menuText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  upgradeItem: {
    backgroundColor: '#fff9e6',
  },
  upgradeContent: {
    flex: 1,
  },
  upgradeText: {
    color: '#FFD700',
    fontWeight: '600',
    fontSize: 16,
  },
  upgradeSubtext: {
    color: '#B8860B',
    fontSize: 12,
    marginTop: 2,
  },
  additionalStatsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  additionalStatItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  additionalStatNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  additionalStatLabel: {
    fontSize: 12,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#667eea',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  recentAnalysesContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  analysisItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  analysisInfo: {
    flex: 1,
  },
  analysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  viralScoreBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  viralScoreText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  viralScoreLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  analysisDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  platformText: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '500',
  },
  dateText: {
    fontSize: 12,
    color: '#666',
  },
  achievementsContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  achievementsList: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  achievementItem: {
    alignItems: 'center',
    gap: 8,
  },
  achievementText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
  },
});