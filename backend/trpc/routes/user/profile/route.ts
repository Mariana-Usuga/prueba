import { protectedProcedure } from '../../../create-context';
import { z } from 'zod';

const updateProfileSchema = z.object({
  displayName: z.string().optional(),
  photoURL: z.string().optional(),
  email: z.string().email().optional(),
});

export const getProfileProcedure = protectedProcedure.query(async ({ ctx }) => {
  try {
    const userDoc = await ctx.adminDb.collection('users').doc(ctx.user.uid).get();
    
    if (!userDoc.exists) {
      // Create user document if it doesn't exist
      const userData = {
        uid: ctx.user.uid,
        email: ctx.user.email,
        displayName: ctx.user.name || null,
        photoURL: ctx.user.picture || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      await ctx.adminDb.collection('users').doc(ctx.user.uid).set(userData);
      return userData;
    }
    
    return { id: userDoc.id, ...userDoc.data() };
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw new Error('Failed to get user profile');
  }
});

export const updateProfileProcedure = protectedProcedure
  .input(updateProfileSchema)
  .mutation(async ({ ctx, input }) => {
    try {
      const updateData = {
        ...input,
        updatedAt: new Date(),
      };
      
      await ctx.adminDb.collection('users').doc(ctx.user.uid).update(updateData);
      
      // Also update Firebase Auth profile if displayName or photoURL changed
      if (input.displayName !== undefined || input.photoURL !== undefined) {
        await ctx.adminAuth.updateUser(ctx.user.uid, {
          displayName: input.displayName,
          photoURL: input.photoURL,
        });
      }
      
      return { success: true, message: 'Profile updated successfully' };
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw new Error('Failed to update user profile');
    }
  });

export const deleteAccountProcedure = protectedProcedure.mutation(async ({ ctx }) => {
  try {
    // Delete user document from Firestore
    await ctx.adminDb.collection('users').doc(ctx.user.uid).delete();
    
    // Delete user from Firebase Auth
    await ctx.adminAuth.deleteUser(ctx.user.uid);
    
    return { success: true, message: 'Account deleted successfully' };
  } catch (error) {
    console.error('Error deleting user account:', error);
    throw new Error('Failed to delete user account');
  }
});

export const getUserStatsProcedure = protectedProcedure.query(async ({ ctx }) => {
  try {
    // Get user's content analyses from the user's subcollection instead of global collection
    const analysesSnapshot = await ctx.adminDb
      .collection('users')
      .doc(ctx.user.uid)
      .collection('content')
      .orderBy('createdAt', 'desc')
      .limit(20) // Reduced limit for better performance
      .get();
    
    const analyses = analysesSnapshot.docs.map(doc => doc.data());
    const totalAnalyses = analyses.length;
    
    if (totalAnalyses === 0) {
      return {
        totalAnalyses: 0,
        avgViralScore: 0,
        topPlatform: 'TikTok',
        contentThisMonth: 0,
        recentAnalyses: []
      };
    }
    
    // Calculate average viral score
    const avgViralScore = Math.round(
      analyses.reduce((sum, analysis) => sum + (analysis.viralScore || 0), 0) / totalAnalyses
    );
    
    // Get content from this month
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);
    
    const contentThisMonth = analyses.filter(analysis => {
      const analysisDate = analysis.createdAt?.toDate ? analysis.createdAt.toDate() : new Date(analysis.createdAt);
      return analysisDate >= currentMonth;
    }).length;
    
    // Find most recommended platform
    const platformCounts = analyses.reduce((acc, analysis) => {
      const platform = analysis.recommendedPlatform || 'TikTok';
      acc[platform] = (acc[platform] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const topPlatform = Object.keys(platformCounts).length > 0 
      ? Object.keys(platformCounts).reduce((a, b) => 
          platformCounts[a] > platformCounts[b] ? a : b
        )
      : 'TikTok';
    
    return {
      totalAnalyses,
      avgViralScore,
      topPlatform,
      contentThisMonth,
      recentAnalyses: analyses.slice(0, 5).map(analysis => ({
        id: analysis.id,
        viralScore: analysis.viralScore,
        recommendedPlatform: analysis.recommendedPlatform,
        createdAt: analysis.createdAt
      }))
    };
  } catch (error) {
    console.error('Error getting user stats:', error);
    // Return default stats if there's an error
    return {
      totalAnalyses: 0,
      avgViralScore: 0,
      topPlatform: 'TikTok',
      contentThisMonth: 0,
      recentAnalyses: []
    };
  }
});