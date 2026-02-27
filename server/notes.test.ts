import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// vi.mock is hoisted - do NOT reference top-level variables inside factory
vi.mock("./db", () => ({
  getNotes: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "테스트 노트",
      content: "테스트 내용",
      category: "자유게시판",
      authorId: 1,
      authorName: "테스트 사용자",
      tags: "태그1,태그2",
      pinned: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  createNote: vi.fn().mockImplementation(async (data: Record<string, unknown>) => ({
    id: 2,
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
  })),
  updateNote: vi.fn().mockImplementation(async (id: number, data: Record<string, unknown>) => ({
    id,
    title: "테스트 노트",
    content: "테스트 내용",
    category: "자유게시판",
    authorId: 1,
    authorName: "테스트 사용자",
    tags: "태그1,태그2",
    pinned: false,
    ...data,
    updatedAt: new Date(),
    createdAt: new Date(),
  })),
  deleteNote: vi.fn().mockResolvedValue(undefined),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createUserContext(overrides?: Partial<AuthenticatedUser>): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "테스트 사용자",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("notes.list", () => {
  it("비로그인 사용자도 노트 목록을 조회할 수 있다", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.notes.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("notes.create", () => {
  it("로그인한 사용자는 노트를 생성할 수 있다", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.notes.create({
      title: "새 노트",
      content: "내용입니다.",
      category: "자유게시판",
      tags: "태그1",
    });
    expect(result).toBeDefined();
    expect(result?.title).toBe("새 노트");
  });

  it("비로그인 사용자는 노트를 생성할 수 없다", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.notes.create({ title: "제목", content: "내용", category: "자유게시판" })
    ).rejects.toThrow();
  });
});

describe("notes.update", () => {
  it("작성자는 자신의 노트를 수정할 수 있다", async () => {
    const ctx = createUserContext({ id: 1 });
    const caller = appRouter.createCaller(ctx);
    const result = await caller.notes.update({ id: 1, title: "수정된 제목" });
    expect(result?.title).toBe("수정된 제목");
  });

  it("다른 사용자는 남의 노트를 수정할 수 없다", async () => {
    const ctx = createUserContext({ id: 999 });
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.notes.update({ id: 1, title: "수정 시도" })
    ).rejects.toThrow();
  });

  it("관리자는 모든 노트를 수정할 수 있다", async () => {
    const ctx = createUserContext({ id: 999, role: "admin" });
    const caller = appRouter.createCaller(ctx);
    const result = await caller.notes.update({ id: 1, title: "관리자 수정" });
    expect(result?.title).toBe("관리자 수정");
  });
});

describe("notes.delete", () => {
  it("작성자는 자신의 노트를 삭제할 수 있다", async () => {
    const ctx = createUserContext({ id: 1 });
    const caller = appRouter.createCaller(ctx);
    const result = await caller.notes.delete({ id: 1 });
    expect(result.success).toBe(true);
  });

  it("다른 사용자는 남의 노트를 삭제할 수 없다", async () => {
    const ctx = createUserContext({ id: 999 });
    const caller = appRouter.createCaller(ctx);
    await expect(caller.notes.delete({ id: 1 })).rejects.toThrow();
  });
});

describe("auth.logout", () => {
  it("로그아웃 시 성공 응답을 반환한다", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
  });
});
