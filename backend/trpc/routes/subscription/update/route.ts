import { z } from 'zod';
import { protectedProcedure } from '../../../create-context';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../../config/firebase-admin';

const subscriptionTierSchema = z.enum(['free', 'insight', 'growth', 'pro']);

export const updateSubscriptionProcedure = protectedProcedure
  .input(z.object({
    tier: subscriptionTierSchema,
  }))
  .mutation(async ({ ctx, input }) => {
    const { user } = ctx;
    const { tier } = input;

    try {
      // Update user's subscription in Firestore
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        subscription: tier,
        subscriptionUpdatedAt: new Date(),
      });

      console.log(`Updated subscription for user ${user.uid} to ${tier}`);

      return {
        success: true,
        subscription: tier,
        message: `Successfully updated subscription to ${tier}`,
      };
    } catch (error) {
      console.error('Error updating subscription:', error);
      throw new Error('Failed to update subscription');
    }
  });