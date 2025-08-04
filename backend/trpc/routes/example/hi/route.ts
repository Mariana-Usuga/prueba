import { z } from "zod";
import { publicProcedure, protectedProcedure } from "../../../create-context";

export const hiProcedure = publicProcedure.query(() => {
  return {
    message: "Hello from tRPC!",
    timestamp: new Date().toISOString(),
  };
});

export const protectedHiProcedure = protectedProcedure.query(({ ctx }) => {
  return {
    message: `Hello ${ctx.user.email || ctx.user.uid}!`,
    timestamp: new Date().toISOString(),
    userId: ctx.user.uid,
  };
});

export default publicProcedure
  .input(z.object({ name: z.string() }))
  .mutation(({ input }) => {
    return {
      hello: input.name,
      date: new Date(),
    };
  });