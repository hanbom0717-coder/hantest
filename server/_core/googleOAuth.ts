import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { ENV } from "./env";
import { sdk } from "./sdk";

export function registerGoogleOAuthRoutes(app: Express) {
  if (!ENV.googleClientId || !ENV.googleClientSecret) {
    console.warn("[Google OAuth] GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET not set, skipping Google OAuth setup.");
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: ENV.googleClientId,
        clientSecret: ENV.googleClientSecret,
        callbackURL: "/api/auth/google/callback",
        passReqToCallback: true,
      },
      async (_req, _accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value ?? null;
          const name = profile.displayName ?? null;
          const openId = `google:${profile.id}`;

          await db.upsertUser({
            openId,
            name,
            email,
            loginMethod: "google",
            lastSignedIn: new Date(),
          });

          done(null, { openId, name, email });
        } catch (err) {
          done(err as Error);
        }
      }
    )
  );

  app.use(passport.initialize());

  // Redirect to Google
  app.get(
    "/api/auth/google",
    (req: Request, res: Response, next) => {
      // Store return path in state
      const returnPath = typeof req.query.returnPath === "string" ? req.query.returnPath : "/";
      const state = Buffer.from(JSON.stringify({ returnPath })).toString("base64url");
      passport.authenticate("google", {
        scope: ["profile", "email"],
        state,
        session: false,
      })(req, res, next);
    }
  );

  // Google callback
  app.get(
    "/api/auth/google/callback",
    (req: Request, res: Response, next) => {
      passport.authenticate("google", { session: false }, async (err: Error | null, user: { openId: string; name: string | null; email: string | null } | false) => {
        if (err || !user) {
          console.error("[Google OAuth] Callback error", err);
          return res.redirect("/?error=google_auth_failed");
        }

        try {
          const sessionToken = await sdk.createSessionToken(user.openId, {
            name: user.name ?? "",
            expiresInMs: ONE_YEAR_MS,
          });

          const cookieOptions = getSessionCookieOptions(req);
          res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

          // Parse return path from state
          let returnPath = "/";
          try {
            const stateParam = typeof req.query.state === "string" ? req.query.state : "";
            const decoded = JSON.parse(Buffer.from(stateParam, "base64url").toString());
            returnPath = decoded.returnPath ?? "/";
          } catch {
            // ignore
          }

          res.redirect(302, returnPath);
        } catch (sessionErr) {
          console.error("[Google OAuth] Session creation failed", sessionErr);
          res.redirect("/?error=session_failed");
        }
      })(req, res, next);
    }
  );
}
