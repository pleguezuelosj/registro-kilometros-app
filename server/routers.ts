import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as db from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  workers: router({
    list: protectedProcedure.query(({ ctx }) => db.getWorkersByUserId(ctx.user.id)),
    getById: protectedProcedure.input(z.object({ id: z.string() })).query(({ input }) => db.getWorkerById(input.id)),
  }),
  vehicles: router({
    listByWorker: protectedProcedure.input(z.object({ workerId: z.string() })).query(({ input }) => db.getVehiclesByWorkerId(input.workerId)),
    getById: protectedProcedure.input(z.object({ id: z.string() })).query(({ input }) => db.getVehicleById(input.id)),
  }),
  trips: router({
    listByWorker: protectedProcedure.input(z.object({ workerId: z.string() })).query(({ input }) => db.getTripsByWorkerId(input.workerId)),
    listPending: protectedProcedure.query(() => db.getPendingTrips()),
    listAll: protectedProcedure.query(() => db.getAllTrips()),
    getById: protectedProcedure.input(z.object({ id: z.string() })).query(({ input }) => db.getTripById(input.id)),
    updateStatus: protectedProcedure.input(z.object({ id: z.string(), estado: z.enum(["pendiente", "validado", "rechazado"]) })).mutation(({ input }) => db.updateTripStatus(input.id, input.estado)),
  })
});

export type AppRouter = typeof appRouter;
