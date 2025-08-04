import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, TextInput, Modal, ActivityIndicator, Switch, Platform, Image } from 'react-native';
import { Stack, router } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';
import { useUserProfile } from '@/hooks/useUserProfile';
import { trpcClient } from '@/lib/trpc';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Camera, Edit3, Mail, Lock, Shield, Eye, EyeOff, Trash2, Bell, Globe, Smartphone, ChevronRight, Save, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import LoadingIndicator from '@/components/LoadingIndicator';

type SettingsSection = 'profile' | 'security' | 'privacy' | 'notifications' | 'account';

export default function AccountSettingsScreen() {
  const { user, userProfile, logout, updatePassword, deleteAccount } = useAuth();
  const { profile: backendProfile, updateProfile, isUpdating } = useUserProfile();
  // Remove useFileUpload hook since we'll handle upload manually
  
  const [activeSection, setActiveSection] = useState<SettingsSection>('profile');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  
  // Profile editing states
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  
  // Password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  
  // Settings states
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [dataCollection, setDataCollection] = useState(true);
  
  // Delete account states
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const profileData = {
    displayName: userProfile?.displayName || 
      (backendProfile && 'displayName' in backendProfile ? backendProfile.displayName : '') || 
      user?.displayName || 'User',
    email: userProfile?.email || 
      (backendProfile && 'email' in backendProfile ? backendProfile.email : '') || 
      user?.email || '',
    photoURL: userProfile?.photoURL || 
      (backendProfile && 'photoURL' in backendProfile ? backendProfile.photoURL : '') || 
      user?.photoURL || null,
    subscription: userProfile?.subscription || 'free'
  };

  const handlePickImage = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera roll permissions to change your profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setProfileImage(imageUri);
        
        try {
          // Create a File-like object for React Native
          const fileName = `profile_${Date.now()}.jpg`;
          const fileType = 'image/jpeg';
          
          // For React Native, we need to create a FormData-like structure
          const fileData = {
            uri: imageUri,
            name: fileName,
            type: fileType
          };
          
          // Get upload URL from backend
          const { uploadUrl, downloadUrl } = await trpcClient.storage.getUploadUrl.mutate({
            fileName,
            fileType,
            folder: 'profile-pictures'
          });
          
          // Upload the file
          const formData = new FormData();
          formData.append('file', fileData as any);
          
          const uploadResponse = await fetch(uploadUrl, {
            method: 'PUT',
            body: formData,
          });
          
          if (!uploadResponse.ok) {
            throw new Error('Failed to upload image');
          }
          
          // Update profile with new photo URL
          await updateProfile({ photoURL: downloadUrl });
          
          Alert.alert('Success', 'Profile picture updated!');
        } catch (error: any) {
          Alert.alert('Error', 'Failed to upload profile picture: ' + error.message);
          setProfileImage(null);
        }
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to pick image: ' + error.message);
    }
  }, [updateProfile]);

  const handleTakePhoto = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera permissions to take a photo.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setProfileImage(imageUri);
        
        try {
          // Create a File-like object for React Native
          const fileName = `profile_${Date.now()}.jpg`;
          const fileType = 'image/jpeg';
          
          // For React Native, we need to create a FormData-like structure
          const fileData = {
            uri: imageUri,
            name: fileName,
            type: fileType
          };
          
          // Get upload URL from backend
          const { uploadUrl, downloadUrl } = await trpcClient.storage.getUploadUrl.mutate({
            fileName,
            fileType,
            folder: 'profile-pictures'
          });
          
          // Upload the file
          const formData = new FormData();
          formData.append('file', fileData as any);
          
          const uploadResponse = await fetch(uploadUrl, {
            method: 'PUT',
            body: formData,
          });
          
          if (!uploadResponse.ok) {
            throw new Error('Failed to upload image');
          }
          
          // Update profile with new photo URL
          await updateProfile({ photoURL: downloadUrl });
          
          Alert.alert('Success', 'Profile picture updated!');
        } catch (error: any) {
          Alert.alert('Error', 'Failed to upload profile picture: ' + error.message);
          setProfileImage(null);
        }
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to take photo: ' + error.message);
    }
  }, [updateProfile]);

  const handleChangeProfilePicture = useCallback(() => {
    Alert.alert(
      'Change Profile Picture',
      'Choose an option',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take Photo', onPress: handleTakePhoto },
        { text: 'Choose from Library', onPress: handlePickImage },
      ]
    );
  }, [handleTakePhoto, handlePickImage]);

  const handleEditProfile = useCallback(() => {
    setEditDisplayName(profileData.displayName);
    setEditEmail(profileData.email);
    setEditModalVisible(true);
  }, [profileData.displayName, profileData.email]);

  const handleSaveProfile = useCallback(async () => {
    if (!editDisplayName.trim()) {
      Alert.alert('Error', 'Display name cannot be empty');
      return;
    }

    try {
      await updateProfile({ 
        displayName: editDisplayName.trim(),
        email: editEmail.trim() || undefined
      });
      setEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    }
  }, [editDisplayName, editEmail, updateProfile]);

  const handleChangePassword = useCallback(async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      if (updatePassword) {
        await updatePassword(currentPassword, newPassword);
        setPasswordModalVisible(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        Alert.alert('Success', 'Password updated successfully!');
      } else {
        Alert.alert('Error', 'Password update not available');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update password');
    } finally {
      setIsUpdatingPassword(false);
    }
  }, [currentPassword, newPassword, confirmPassword, updatePassword]);

  const handleDeleteAccount = useCallback(async () => {
    if (deleteConfirmText !== 'DELETE') {
      Alert.alert('Error', 'Please type "DELETE" to confirm account deletion');
      return;
    }

    setIsDeletingAccount(true);
    try {
      if (deleteAccount) {
        await deleteAccount();
        router.replace('/auth/login');
      } else {
        Alert.alert('Error', 'Account deletion not available');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to delete account');
    } finally {
      setIsDeletingAccount(false);
      setDeleteModalVisible(false);
    }
  }, [deleteConfirmText, deleteAccount]);

  const renderProfileSection = () => (
    <View style={styles.sectionContent}>
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            {profileImage || profileData.photoURL ? (
              <Image 
                source={{ uri: profileImage || profileData.photoURL! }} 
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : (
              <User size={40} color="#667eea" />
            )}
          </View>
          <TouchableOpacity 
            style={styles.changePhotoButton}
            onPress={handleChangeProfilePicture}
          >
            <Camera size={16} color="white" />
          </TouchableOpacity>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{profileData.displayName}</Text>
          <Text style={styles.profileEmail}>{profileData.email}</Text>
        </View>
        <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
          <Edit3 size={20} color="#667eea" />
        </TouchableOpacity>
      </View>

      <View style={styles.settingsList}>
        <TouchableOpacity style={styles.settingItem} onPress={handleEditProfile}>
          <User size={20} color="#667eea" />
          <Text style={styles.settingText}>Edit Profile Information</Text>
          <ChevronRight size={20} color="#ccc" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.settingItem} onPress={handleChangeProfilePicture}>
          <Camera size={20} color="#667eea" />
          <Text style={styles.settingText}>Change Profile Picture</Text>
          <ChevronRight size={20} color="#ccc" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSecuritySection = () => (
    <View style={styles.sectionContent}>
      <View style={styles.settingsList}>
        <TouchableOpacity 
          style={styles.settingItem} 
          onPress={() => setPasswordModalVisible(true)}
        >
          <Lock size={20} color="#667eea" />
          <Text style={styles.settingText}>Change Password</Text>
          <ChevronRight size={20} color="#ccc" />
        </TouchableOpacity>
        
        <View style={styles.settingItem}>
          <Shield size={20} color="#667eea" />
          <View style={styles.settingContent}>
            <Text style={styles.settingText}>Two-Factor Authentication</Text>
            <Text style={styles.settingSubtext}>Coming soon</Text>
          </View>
          <Switch 
            value={false} 
            disabled={true}
            trackColor={{ false: '#ccc', true: '#667eea' }}
          />
        </View>
      </View>
    </View>
  );

  const renderPrivacySection = () => (
    <View style={styles.sectionContent}>
      <View style={styles.settingsList}>
        <View style={styles.settingItem}>
          <Eye size={20} color="#667eea" />
          <View style={styles.settingContent}>
            <Text style={styles.settingText}>Analytics & Data Collection</Text>
            <Text style={styles.settingSubtext}>Help improve our service</Text>
          </View>
          <Switch 
            value={analyticsEnabled} 
            onValueChange={setAnalyticsEnabled}
            trackColor={{ false: '#ccc', true: '#667eea' }}
          />
        </View>
        
        <View style={styles.settingItem}>
          <Globe size={20} color="#667eea" />
          <View style={styles.settingContent}>
            <Text style={styles.settingText}>Data Collection</Text>
            <Text style={styles.settingSubtext}>Allow usage data collection</Text>
          </View>
          <Switch 
            value={dataCollection} 
            onValueChange={setDataCollection}
            trackColor={{ false: '#ccc', true: '#667eea' }}
          />
        </View>
      </View>
    </View>
  );

  const renderNotificationsSection = () => (
    <View style={styles.sectionContent}>
      <View style={styles.settingsList}>
        <View style={styles.settingItem}>
          <Bell size={20} color="#667eea" />
          <View style={styles.settingContent}>
            <Text style={styles.settingText}>All Notifications</Text>
            <Text style={styles.settingSubtext}>Master notification toggle</Text>
          </View>
          <Switch 
            value={notificationsEnabled} 
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#ccc', true: '#667eea' }}
          />
        </View>
        
        <View style={[styles.settingItem, { opacity: notificationsEnabled ? 1 : 0.5 }]}>
          <Mail size={20} color="#667eea" />
          <View style={styles.settingContent}>
            <Text style={styles.settingText}>Email Notifications</Text>
            <Text style={styles.settingSubtext}>Analysis results and updates</Text>
          </View>
          <Switch 
            value={emailNotifications && notificationsEnabled} 
            onValueChange={setEmailNotifications}
            disabled={!notificationsEnabled}
            trackColor={{ false: '#ccc', true: '#667eea' }}
          />
        </View>
        
        <View style={[styles.settingItem, { opacity: notificationsEnabled ? 1 : 0.5 }]}>
          <Smartphone size={20} color="#667eea" />
          <View style={styles.settingContent}>
            <Text style={styles.settingText}>Push Notifications</Text>
            <Text style={styles.settingSubtext}>Real-time alerts on your device</Text>
          </View>
          <Switch 
            value={pushNotifications && notificationsEnabled} 
            onValueChange={setPushNotifications}
            disabled={!notificationsEnabled}
            trackColor={{ false: '#ccc', true: '#667eea' }}
          />
        </View>
      </View>
    </View>
  );

  const renderAccountSection = () => (
    <View style={styles.sectionContent}>
      <View style={styles.settingsList}>
        <View style={styles.settingItem}>
          <View style={styles.accountInfo}>
            <Text style={styles.accountLabel}>Account Type</Text>
            <Text style={styles.accountValue}>{profileData.subscription.toUpperCase()}</Text>
          </View>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.accountInfo}>
            <Text style={styles.accountLabel}>Member Since</Text>
            <Text style={styles.accountValue}>
              {userProfile?.createdAt ? 
                new Date(userProfile.createdAt).toLocaleDateString() : 
                'Recently'
              }
            </Text>
          </View>
        </View>
      </View>
      
      <View style={styles.dangerZone}>
        <Text style={styles.dangerTitle}>Danger Zone</Text>
        <TouchableOpacity 
          style={styles.dangerButton}
          onPress={() => setDeleteModalVisible(true)}
        >
          <Trash2 size={20} color="#ff4757" />
          <Text style={styles.dangerButtonText}>Delete Account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'profile': return renderProfileSection();
      case 'security': return renderSecuritySection();
      case 'privacy': return renderPrivacySection();
      case 'notifications': return renderNotificationsSection();
      case 'account': return renderAccountSection();
      default: return renderProfileSection();
    }
  };

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingIndicator />
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Account Settings',
          headerStyle: { backgroundColor: '#667eea' },
          headerTintColor: 'white',
          headerTitleStyle: { fontWeight: 'bold' }
        }} 
      />
      
      <View style={styles.container}>
        <View style={styles.tabContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { key: 'profile', label: 'Profile', icon: User },
              { key: 'security', label: 'Security', icon: Lock },
              { key: 'privacy', label: 'Privacy', icon: Shield },
              { key: 'notifications', label: 'Notifications', icon: Bell },
              { key: 'account', label: 'Account', icon: Smartphone },
            ].map(({ key, label, icon: Icon }) => (
              <TouchableOpacity
                key={key}
                style={[
                  styles.tab,
                  activeSection === key && styles.activeTab
                ]}
                onPress={() => setActiveSection(key as SettingsSection)}
              >
                <Icon 
                  size={20} 
                  color={activeSection === key ? '#667eea' : '#666'} 
                />
                <Text style={[
                  styles.tabText,
                  activeSection === key && styles.activeTabText
                ]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView style={styles.content}>
          {renderContent()}
        </ScrollView>

        {/* Edit Profile Modal */}
        <Modal
          visible={editModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setEditModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                  <X size={24} color="#666" />
                </TouchableOpacity>
              </View>
              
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
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.textInput}
                  value={editEmail}
                  onChangeText={setEditEmail}
                  placeholder="Enter your email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              
              <TouchableOpacity 
                style={styles.saveButton} 
                onPress={handleSaveProfile}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Save size={20} color="white" />
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Change Password Modal */}
        <Modal
          visible={passwordModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setPasswordModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Change Password</Text>
                <TouchableOpacity onPress={() => setPasswordModalVisible(false)}>
                  <X size={24} color="#666" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Current Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    placeholder="Enter current password"
                    secureTextEntry={!showCurrentPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity 
                    style={styles.eyeButton}
                    onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    {showCurrentPassword ? 
                      <EyeOff size={20} color="#666" /> : 
                      <Eye size={20} color="#666" />
                    }
                  </TouchableOpacity>
                </View>
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>New Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Enter new password"
                    secureTextEntry={!showNewPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity 
                    style={styles.eyeButton}
                    onPress={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? 
                      <EyeOff size={20} color="#666" /> : 
                      <Eye size={20} color="#666" />
                    }
                  </TouchableOpacity>
                </View>
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Confirm New Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm new password"
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity 
                    style={styles.eyeButton}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? 
                      <EyeOff size={20} color="#666" /> : 
                      <Eye size={20} color="#666" />
                    }
                  </TouchableOpacity>
                </View>
              </View>
              
              <TouchableOpacity 
                style={styles.saveButton} 
                onPress={handleChangePassword}
                disabled={isUpdatingPassword}
              >
                {isUpdatingPassword ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Lock size={20} color="white" />
                    <Text style={styles.saveButtonText}>Update Password</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Delete Account Modal */}
        <Modal
          visible={deleteModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setDeleteModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: '#ff4757' }]}>Delete Account</Text>
                <TouchableOpacity onPress={() => setDeleteModalVisible(false)}>
                  <X size={24} color="#666" />
                </TouchableOpacity>
              </View>
              
              <Text style={styles.warningText}>
                This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
              </Text>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Type "DELETE" to confirm</Text>
                <TextInput
                  style={styles.textInput}
                  value={deleteConfirmText}
                  onChangeText={setDeleteConfirmText}
                  placeholder="DELETE"
                  autoCapitalize="characters"
                />
              </View>
              
              <TouchableOpacity 
                style={[styles.saveButton, { backgroundColor: '#ff4757' }]} 
                onPress={handleDeleteAccount}
                disabled={isDeletingAccount || deleteConfirmText !== 'DELETE'}
              >
                {isDeletingAccount ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Trash2 size={20} color="white" />
                    <Text style={styles.saveButtonText}>Delete Account</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </>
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
  tabContainer: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 20,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#f0f4ff',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#667eea',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  sectionContent: {
    padding: 20,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    gap: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  changePhotoButton: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
  },
  editButton: {
    padding: 8,
  },
  settingsList: {
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  settingSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  accountInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accountLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  accountValue: {
    fontSize: 16,
    color: '#667eea',
    fontWeight: '600',
  },
  dangerZone: {
    marginTop: 40,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dangerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ff4757',
    marginBottom: 16,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff5f5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffebee',
    gap: 12,
  },
  dangerButtonText: {
    fontSize: 16,
    color: '#ff4757',
    fontWeight: '600',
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
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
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
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  passwordInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
  },
  eyeButton: {
    padding: 12,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#667eea',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  warningText: {
    fontSize: 14,
    color: '#ff4757',
    marginBottom: 20,
    lineHeight: 20,
  },
});