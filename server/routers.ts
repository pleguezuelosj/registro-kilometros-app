import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as db from "./db";
import * as authService from "./auth-service";

export const appRouter = router({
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
    login: publicProcedure
      .input(z.object({ username: z.string(), password: z.string() }))
      .mutation(async ({ input }) => {
        const result = await authService.loginUser(input.username, input.password);
        return result;
      }),
    createUser: publicProcedure
      .input(z.object({ username: z.string(), password: z.string(), name: z.string(), email: z.string(), role: z.enum(["user", "admin", "supervisor"]).optional() }))
      .mutation(async ({ input }) => {
        const result = await authService.createUser(input.username, input.password, input.name, input.email, input.role || "user");
        return result;
      }),
    changePassword: protectedProcedure
      .input(z.object({ oldPassword: z.string(), newPassword: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const result = await authService.changePassword(ctx.user.id, input.oldPassword, input.newPassword);
        return result;
      }),
  }),

  workers: router({
    list: protectedProcedure.query(({ ctx }) => db.getWorkersByUserId(ctx.user.id)),
    getById: protectedProcedure.input(z.object({ id: z.string() })).query(({ input }) => db.getWorkerById(input.id)),
    create: protectedProcedure
      .input(z.object({ nombre: z.string(), email: z.string(), telefono: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Only admin can create workers");
        }
        const workerId = await db.createWorker({
          id: crypto.randomUUID(),
          userId: ctx.user.id,
          nombre: input.nombre,
          email: input.email,
          telefono: input.telefono,
        });
        return { id: workerId };
      }),
    update: protectedProcedure
      .input(z.object({ id: z.string(), nombre: z.string().optional(), email: z.string().optional(), telefono: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Only admin can update workers");
        }
        await db.updateWorker(input.id, {
          nombre: input.nombre,
          email: input.email,
          telefono: input.telefono,
        });
        return { success: true };
      }),
  }),

  vehicles: router({
    listByWorker: protectedProcedure.input(z.object({ workerId: z.string() })).query(({ input }) => db.getVehiclesByWorkerId(input.workerId)),
    getById: protectedProcedure.input(z.object({ id: z.string() })).query(({ input }) => db.getVehicleById(input.id)),
    create: protectedProcedure
      .input(z.object({ marca: z.string(), modelo: z.string(), matricula: z.string(), kmIniciales: z.number(), trabajadorId: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Only admin can create vehicles");
        }
        const vehicleId = await db.createVehicle({
          id: crypto.randomUUID(),
          marca: input.marca,
          modelo: input.modelo,
          matricula: input.matricula,
          kmIniciales: input.kmIniciales.toString(),
          trabajadorId: input.trabajadorId,
        });
        return { id: vehicleId };
      }),
    update: protectedProcedure
      .input(z.object({ id: z.string(), marca: z.string().optional(), modelo: z.string().optional(), matricula: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Only admin can update vehicles");
        }
        await db.updateVehicle(input.id, {
          marca: input.marca,
          modelo: input.modelo,
          matricula: input.matricula,
        });
        return { success: true };
      }),
  }),

  trips: router({
    listByWorker: protectedProcedure.input(z.object({ workerId: z.string() })).query(({ input }) => db.getTripsByWorkerId(input.workerId)),
    listPending: protectedProcedure.query(() => db.getPendingTrips()),
    listAll: protectedProcedure.query(() => db.getAllTrips()),
    getById: protectedProcedure.input(z.object({ id: z.string() })).query(({ input }) => db.getTripById(input.id)),
    updateStatus: protectedProcedure.input(z.object({ id: z.string(), estado: z.enum(["pendiente", "validado", "rechazado"]) })).mutation(({ input }) => db.updateTripStatus(input.id, input.estado)),
    create: protectedProcedure
      .input(z.object({ trabajadorId: z.string(), vehiculoId: z.string(), fecha: z.date(), kmInicial: z.number(), kmFinal: z.number(), origen: z.string(), destino: z.string(), notas: z.string().optional() }))
      .mutation(async ({ input }) => {
        const tripId = await db.createTrip({
          id: crypto.randomUUID(),
          trabajadorId: input.trabajadorId,
          vehiculoId: input.vehiculoId,
          fecha: input.fecha,
          kmInicial: input.kmInicial.toString(),
          kmFinal: input.kmFinal.toString(),
          origen: input.origen,
          destino: input.destino,
          notas: input.notas,
        });
        return { id: tripId };
      }),
  })
});

export type AppRouter = typeof appRouter;
