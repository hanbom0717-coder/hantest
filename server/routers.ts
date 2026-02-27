import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getNotes, createNote, updateNote, deleteNote } from "./db";

const noteCategory = z.enum(["공지사항", "회의록", "활동일지", "자료실", "자유게시판"]);

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  notes: router({
    list: publicProcedure
      .input(z.object({ category: z.string().optional(), search: z.string().optional() }).optional())
      .query(async ({ input }) => getNotes(input)),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(255),
        content: z.string().min(1),
        category: noteCategory,
        tags: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return createNote({
          title: input.title,
          content: input.content,
          category: input.category,
          authorId: ctx.user.id,
          authorName: ctx.user.name ?? "익명",
          tags: input.tags ?? "",
          pinned: false,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        content: z.string().min(1).optional(),
        category: noteCategory.optional(),
        tags: z.string().optional(),
        pinned: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        const all = await getNotes();
        const existing = all.find(n => n.id === id);
        if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
        if (existing.authorId !== ctx.user.id && ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        return updateNote(id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const all = await getNotes();
        const existing = all.find(n => n.id === input.id);
        if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
        if (existing.authorId !== ctx.user.id && ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        await deleteNote(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
