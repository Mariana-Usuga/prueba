import { trpc } from '@/lib/trpc';

export function useUserProfile() {
  const profileQuery = trpc.user.getProfile.useQuery(undefined, {
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
  const updateProfileMutation = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      profileQuery.refetch();
    },
  });
  const deleteAccountMutation = trpc.user.deleteAccount.useMutation();

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    error: profileQuery.error,
    updateProfile: updateProfileMutation.mutate,
    isUpdating: updateProfileMutation.isPending,
    updateError: updateProfileMutation.error,
    deleteAccount: deleteAccountMutation.mutate,
    isDeleting: deleteAccountMutation.isPending,
    deleteError: deleteAccountMutation.error,
    refetch: profileQuery.refetch,
  };
}