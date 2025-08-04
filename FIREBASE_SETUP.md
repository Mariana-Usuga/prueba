# Firebase Setup Instructions

## ✅ Completed Setup

Your Firebase integration is now complete! Here's what has been set up:

### 1. Firebase Admin SDK Configuration
- ✅ Service account key configured in `backend/config/service-account.json`
- ✅ Firebase Admin initialized in `backend/trpc/create-context.ts`
- ✅ Authentication context created for tRPC procedures

### 2. User Management Routes
- ✅ `trpc.user.getProfile` - Get user profile data
- ✅ `trpc.user.updateProfile` - Update user profile
- ✅ `trpc.user.deleteAccount` - Delete user account

### 3. File Upload Routes
- ✅ `trpc.storage.getUploadUrl` - Get signed upload URL
- ✅ `trpc.storage.getDownloadUrl` - Get signed download URL
- ✅ `trpc.storage.deleteFile` - Delete user files
- ✅ `trpc.storage.listUserFiles` - List user's files

### 4. Custom Hooks
- ✅ `useUserProfile()` - Easy user profile management
- ✅ `useFileUpload()` - Easy file upload functionality

## 🔧 Next Steps - Apply Security Rules

### Firestore Security Rules
1. Go to Firebase Console → Firestore Database → Rules
2. Copy and paste the contents of `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Content documents - users can only access their own content
    match /content/{contentId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    // Analytics/insights - users can only access their own analytics
    match /analytics/{analyticsId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    // User settings - users can only access their own settings
    match /userSettings/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Subscription data - users can only access their own subscription
    match /subscriptions/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // AI analysis results - users can only access their own results
    match /aiAnalysis/{analysisId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    // Default deny rule for all other documents
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Storage Security Rules
1. Go to Firebase Console → Storage → Rules
2. Copy and paste the contents of `storage.rules`:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Users can only access files in their own folder
    match /uploads/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Profile pictures - users can only access their own profile pictures
    match /profile-pictures/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Content uploads - users can only access their own content files
    match /content/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Temporary uploads - users can only access their own temp files
    match /temp/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Public files (if needed) - read-only for authenticated users
    match /public/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if false; // Only allow writes through admin SDK
    }
    
    // Default deny rule for all other files
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

## 🚀 Usage Examples

### Using User Profile Hook
```typescript
import { useUserProfile } from '@/hooks/useUserProfile';

function ProfileScreen() {
  const { profile, updateProfile, isLoading } = useUserProfile();

  const handleUpdateProfile = () => {
    updateProfile({
      displayName: 'New Name',
      photoURL: 'https://example.com/photo.jpg'
    });
  };

  if (isLoading) return <Text>Loading...</Text>;

  return (
    <View>
      <Text>{profile?.displayName}</Text>
      <Button onPress={handleUpdateProfile} title="Update Profile" />
    </View>
  );
}
```

### Using File Upload Hook
```typescript
import { useFileUpload } from '@/hooks/useFileUpload';

function UploadScreen() {
  const { uploadFile, isUploading, uploadProgress } = useFileUpload();

  const handleFileUpload = async (file: File) => {
    try {
      const result = await uploadFile(file, 'content');
      console.log('File uploaded:', result);
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  return (
    <View>
      {isUploading && <Text>Upload Progress: {uploadProgress}%</Text>}
      {/* Your file picker component */}
    </View>
  );
}
```

## 🔐 Security Features

- **Authentication Required**: All routes require valid Firebase Auth tokens
- **User Isolation**: Users can only access their own data
- **File Security**: Users can only upload/download files in their own folders
- **Admin SDK**: Backend uses Firebase Admin SDK for secure server-side operations
- **Signed URLs**: File uploads use signed URLs for secure direct-to-storage uploads

## 📱 Mobile App Compatibility

Yes, you should choose "Web App" in Firebase Console even for mobile apps when using Expo/React Native. This is because:

1. Expo uses Firebase Web SDK, not native SDKs
2. The configuration works for both web and mobile platforms
3. React Native Web compatibility is maintained
4. All Firebase features work consistently across platforms

Your setup is now production-ready with proper security rules and user management! 🎉