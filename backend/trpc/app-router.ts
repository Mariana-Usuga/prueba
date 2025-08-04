import { createTRPCRouter } from "./create-context";
import hiRoute, { hiProcedure, protectedHiProcedure } from "./routes/example/hi/route";
import { analyzeContentProcedure, testVertexAIProcedure } from "./routes/ai/analyze-content/route";
import { getProfileProcedure, updateProfileProcedure, deleteAccountProcedure, getUserStatsProcedure } from "./routes/user/profile/route";
import { getUploadUrlProcedure, getDownloadUrlProcedure, deleteFileProcedure, listUserFilesProcedure } from "./routes/storage/upload/route";

export const appRouter = createTRPCRouter({
  example: createTRPCRouter({
    hi: hiRoute,
    hello: hiProcedure,
    protectedHello: protectedHiProcedure,
  }),
  ai: createTRPCRouter({
    analyzeContent: analyzeContentProcedure,
    testVertexAI: testVertexAIProcedure,
  }),
  user: createTRPCRouter({
    getProfile: getProfileProcedure,
    updateProfile: updateProfileProcedure,
    deleteAccount: deleteAccountProcedure,
    getStats: getUserStatsProcedure,
  }),
  storage: createTRPCRouter({
    getUploadUrl: getUploadUrlProcedure,
    getDownloadUrl: getDownloadUrlProcedure,
    deleteFile: deleteFileProcedure,
    listUserFiles: listUserFilesProcedure,
  }),
});

export type AppRouter = typeof appRouter;