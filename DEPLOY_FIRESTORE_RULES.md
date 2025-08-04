# Deploy Firestore Rules

The permission denied error you're seeing is because the updated Firestore rules haven't been deployed yet. Here's how to fix it:

## Option 1: Deploy via Firebase Console (Recommended)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `quickfyre98-467100`
3. Navigate to **Firestore Database** → **Rules**
4. Copy the contents from `firestore.rules` in your project
5. Paste it into the rules editor
6. Click **Publish**

## Option 2: Deploy via Firebase CLI

If you have Firebase CLI installed:

```bash
# Install Firebase CLI if you haven't
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project (if not done)
firebase init firestore

# Deploy the rules
firebase deploy --only firestore:rules
```

## What the Updated Rules Fix

The new rules properly handle:
- ✅ User subcollections (`/users/{userId}/content/{contentId}`)
- ✅ Proper authentication checks
- ✅ Read/write permissions for user's own data
- ✅ Fallback for global collections if needed

## Verify Rules Are Working

After deploying, the permission denied errors should stop. You can test by:
1. Logging into your app
2. Uploading content
3. Checking that content appears in your feed

## Current Rule Structure

```
/users/{userId} - User can read/write their own profile
  /content/{contentId} - User can CRUD their own content
  /analytics/{analyticsId} - User can CRUD their own analytics
  /settings/{settingId} - User can CRUD their own settings
  /aiAnalysis/{analysisId} - User can CRUD their own AI analysis
```

The rules ensure users can only access their own data while maintaining security.