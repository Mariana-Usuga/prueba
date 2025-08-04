import { protectedProcedure } from '../../../create-context';
import { z } from 'zod';
import admin from 'firebase-admin';

const uploadSchema = z.object({
  fileName: z.string(),
  fileType: z.string(),
  folder: z.string().optional().default('uploads'),
});

const deleteFileSchema = z.object({
  filePath: z.string(),
});

export const getUploadUrlProcedure = protectedProcedure
  .input(uploadSchema)
  .mutation(async ({ ctx, input }) => {
    try {
      const bucket = admin.storage().bucket();
      const fileName = `${input.folder}/${ctx.user.uid}/${Date.now()}_${input.fileName}`;
      const file = bucket.file(fileName);

      // Generate a signed URL for uploading
      const [signedUrl] = await file.getSignedUrl({
        version: 'v4',
        action: 'write',
        expires: Date.now() + 15 * 60 * 1000, // 15 minutes
        contentType: input.fileType,
      });

      return {
        uploadUrl: signedUrl,
        filePath: fileName,
        downloadUrl: `https://storage.googleapis.com/${bucket.name}/${fileName}`,
      };
    } catch (error) {
      console.error('Error generating upload URL:', error);
      throw new Error('Failed to generate upload URL');
    }
  });

export const getDownloadUrlProcedure = protectedProcedure
  .input(z.object({ filePath: z.string() }))
  .query(async ({ input }) => {
    try {
      const bucket = admin.storage().bucket();
      const file = bucket.file(input.filePath);

      // Generate a signed URL for downloading
      const [signedUrl] = await file.getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + 60 * 60 * 1000, // 1 hour
      });

      return { downloadUrl: signedUrl };
    } catch (error) {
      console.error('Error generating download URL:', error);
      throw new Error('Failed to generate download URL');
    }
  });

export const deleteFileProcedure = protectedProcedure
  .input(deleteFileSchema)
  .mutation(async ({ ctx, input }) => {
    try {
      const bucket = admin.storage().bucket();
      const file = bucket.file(input.filePath);

      // Check if file belongs to the current user
      if (!input.filePath.includes(ctx.user.uid)) {
        throw new Error('Unauthorized to delete this file');
      }

      await file.delete();

      return { success: true, message: 'File deleted successfully' };
    } catch (error) {
      console.error('Error deleting file:', error);
      throw new Error('Failed to delete file');
    }
  });

export const listUserFilesProcedure = protectedProcedure
  .input(z.object({ folder: z.string().optional().default('uploads') }))
  .query(async ({ ctx, input }) => {
    try {
      const bucket = admin.storage().bucket();
      const prefix = `${input.folder}/${ctx.user.uid}/`;

      const [files] = await bucket.getFiles({ prefix });

      const fileList = await Promise.all(
        files.map(async (file) => {
          const [metadata] = await file.getMetadata();
          return {
            name: file.name,
            size: metadata.size,
            contentType: metadata.contentType,
            created: metadata.timeCreated,
            updated: metadata.updated,
          };
        })
      );

      return fileList;
    } catch (error) {
      console.error('Error listing user files:', error);
      throw new Error('Failed to list user files');
    }
  });