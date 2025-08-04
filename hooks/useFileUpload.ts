import { trpc } from '@/lib/trpc';
import { useState } from 'react';

export function useFileUpload() {
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const getUploadUrlMutation = trpc.storage.getUploadUrl.useMutation();
  const deleteFileMutation = trpc.storage.deleteFile.useMutation();
  const listFilesQuery = trpc.storage.listUserFiles.useQuery({ folder: 'uploads' });

  const uploadFile = async (file: File, folder: string = 'uploads') => {
    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Get signed upload URL
      const { uploadUrl, filePath, downloadUrl } = await getUploadUrlMutation.mutateAsync({
        fileName: file.name,
        fileType: file.type,
        folder,
      });

      // Upload file to Firebase Storage using signed URL
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }

      setUploadProgress(100);
      setIsUploading(false);

      return {
        filePath,
        downloadUrl,
        fileName: file.name,
        fileType: file.type,
        size: file.size,
      };
    } catch (error) {
      setIsUploading(false);
      setUploadProgress(0);
      throw error;
    }
  };

  const deleteFile = async (filePath: string) => {
    await deleteFileMutation.mutateAsync({ filePath });
    listFilesQuery.refetch();
  };

  return {
    uploadFile,
    deleteFile,
    isUploading,
    uploadProgress,
    files: listFilesQuery.data || [],
    isLoadingFiles: listFilesQuery.isLoading,
    refetchFiles: listFilesQuery.refetch,
    uploadError: getUploadUrlMutation.error,
    deleteError: deleteFileMutation.error,
  };
}