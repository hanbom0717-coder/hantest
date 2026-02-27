import { describe, expect, it } from "vitest";

/**
 * Supabase 연결 및 환경변수 검증 테스트
 * 실제 DB 호출 없이 환경변수 존재 여부와 URL 형식만 검증합니다.
 */
describe("Supabase configuration", () => {
  it("SUPABASE_URL is set and valid", () => {
    const url = process.env.SUPABASE_URL;
    expect(url).toBeDefined();
    expect(url).toMatch(/^https:\/\/.+\.supabase\.co$/);
  });

  it("SUPABASE_ANON_KEY is set and is a JWT", () => {
    const key = process.env.SUPABASE_ANON_KEY;
    expect(key).toBeDefined();
    // JWT has 3 parts separated by dots
    expect(key?.split(".").length).toBe(3);
  });

  it("SUPABASE_SERVICE_ROLE_KEY is set and is a JWT", () => {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(key).toBeDefined();
    expect(key?.split(".").length).toBe(3);
  });

  it("VITE_SUPABASE_URL matches SUPABASE_URL", () => {
    expect(process.env.VITE_SUPABASE_URL).toBe(process.env.SUPABASE_URL);
  });

  it("VITE_SUPABASE_ANON_KEY matches SUPABASE_ANON_KEY", () => {
    expect(process.env.VITE_SUPABASE_ANON_KEY).toBe(process.env.SUPABASE_ANON_KEY);
  });
});
