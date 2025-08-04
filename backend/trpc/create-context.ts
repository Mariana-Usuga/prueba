import { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import admin from "firebase-admin";

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  const serviceAccount = require('../config/service-account.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: "quickfyre98-467100",
    storageBucket: "quickfyre98.firebasestorage.app",
  });
}

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();

// Context creation function
export const createContext = async (opts: FetchCreateContextFnOptions) => {
  const authHeader = opts.req.headers.get('authorization');
  let user: admin.auth.DecodedIdToken | null = null;

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      user = await adminAuth.verifyIdToken(token);
    } catch (error) {
      console.log('Invalid token:', error);
    }
  }

  return {
    req: opts.req,
    user,
    adminAuth,
    adminDb,
  };
};

export type Context = Awaited<ReturnType<typeof createContext>>;

// Initialize tRPC
const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;

// Protected procedure that requires authentication
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in to access this resource',
    });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});