import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import twilio from "twilio";
import { GoogleGenAI, Type } from "@google/genai";

// Helper to strip markdown backticks from JSON string safely
function cleanJsonString(str: string): string {
  let cleaned = str.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

// Robust fallback model selector and generator
async function generateContentWithFallback(ai: any, params: any) {
  const modelsToTry = [
    params.model || "gemini-3.8-flash", 
    "gemini-3.8-flash", 
    "gemini-3.1-flash-lite", 
    "gemini-flash-latest"
  ];
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    try {
      return await ai.models.generateContent({
        ...params,
        model: modelName
      });
    } catch (err: any) {
      lastError = err;
      console.warn(`Model ${modelName} call failed with error:`, err?.message || err);
    }
  }

  throw lastError || new Error("All Gemini models encountered quota or access limits. Please try again in a few moments or check your API key quota.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Mock OAuth Authorization Endpoint for external tests / OAuth flows
  app.get("/oauth/authorize", (req, res) => {
    const { response_type, client_id, redirect_uri, scope, state, code_challenge, code_challenge_method, prompt } = req.query;
    console.log("OAuth Authorize Request:", req.query);

    if (!redirect_uri) {
      return res.status(400).send("redirect_uri is required");
    }

    if (prompt === "none") {
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Security-Policy", "script-src 'self'");
      res.setHeader("Set-Cookie", "Current-User=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT");
      res.setHeader("X-XSS-Protection", "0");
      res.setHeader("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.setHeader("X-Frame-Options", "DENY");

      const baseRedirect = redirect_uri as string;
      const hash = "error=login_required&session_state=d9ee8cfca3108e35d97ea152e48167794bec00458cb8260b3a5a26898950cad9.2a6ccb10e8e8e17b72313ba4bfc137dc1c49b40430411e7d5cbf7ef6f0d94f03";
      const targetLocation = baseRedirect + (baseRedirect.includes("#") ? "&" : "#") + hash;

      res.setHeader("Location", targetLocation);
      return res.status(302).end();
    }

    if (client_id === "login") {
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Security-Policy", "script-src 'self'");
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Language", "en");
      res.setHeader("X-XSS-Protection", "0");
      res.setHeader("X-Frame-Options", "DENY");

      try {
        const targetUrl = new URL(redirect_uri as string);
        targetUrl.searchParams.set("code", "lfLAcW8ffw1TnTbZSSQoXIvuuNgD1D3k");
        if (state) {
          targetUrl.searchParams.set("state", state as string);
        }
        res.setHeader("Location", targetUrl.toString());
        return res.status(302).end();
      } catch (err: any) {
        console.error("Invalid redirect_uri:", redirect_uri, err);
        return res.status(400).send("Invalid redirect_uri format");
      }
    }

    if (client_id === "app") {
      const respType = response_type ? (response_type as string).trim() : "";

      if (respType === "token") {
        res.setHeader("Strict-Transport-Security", "max-age=31536000");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "script-src 'self'");
        res.setHeader("Set-Cookie", "X-Uaa-Csrf=P0pXUkwuwpBVGbHLVPRAf5; Path=/; Max-Age=86400; Expires=Tue, 23 Jun 2026 17:10:56 GMT; HttpOnly; SameSite=Lax");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Content-Language", "en");
        res.setHeader("X-Frame-Options", "DENY");

        const baseRedirect = redirect_uri as string;
        const hash = "token_type=bearer&access_token=eyJqa3UiOiJodHRwczovL2xvY2FsaG9zdDo4MDgwL3VhYS90b2tlbl9rZXlzIiwia2lkIjoia2V5LWlkLTEiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI5Nzk2NDgyOC0zYmQ4LTQ1ZjctYjZjNS1kYThiYjYzOWUwZmQiLCJ1c2VyX25hbWUiOiJtYXJpc3NhIiwib3JpZ2luIjoidWFhIiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3VhYS9vYXV0aC90b2tlbiIsImNsaWVudF9pZCI6ImFwcCIsImF1ZCI6WyJhcHAiLCJvcGVuaWQiXSwiemlkIjoidWFhIiwiZ3JhbnRfdHlwZSI6ImltcGxiY2l0IiwidXNlcl9pZCI6Ijk3OTY0ODI4LTNiZDgtNDVmNy1iNmM1LWRhOGJiNjM5ZTBmZCIsImF6cCI6ImFwcCIsInNjb3BlIjpbIm9wZW5pZCJdLCJhdXRoX3RpbWUiOjE3ODIxNDgyNTYsImV4cCI6MTc4MjE5MTQ1NiwiaWF0IjoxNzgyMTQ4MjU2LCJqdGkiOiI0ZjM3MjNhMDZmOWE0OGE4YmNmNGNjOWNlMzI5ZTA0NCIsImVtYWlsIjoibWFyaXNzYUB0ZXN0Lm9yZyIsInJldl9zaWciOiJjNDVkMDRiOSIsImNpZCI6ImFwcCJ9.ckFpPi5O9oLokE8ImUOyvO6ExN0Jl6E1xodGVo15WLns4jZl97S05WLeGDfaQ5qtq2BthnE4mLrKjQKL5gnUHl8xv9SO0W_Qh88h3qww51KDS26pDyikWlhwPxf6rIqB0MVTsWS0JKAqXY3h7gGM_XgrCZlzHoAwiTDRnTho4RO8ys9IYw-JQ0V2ly_9XV7T6N6e6oNJe7CQXWkYQeAinZKC2tOQ4zulzryBlwiOAkwipliZncWfAPTKVyRj3_oe145iuBeHZQnP1HlxNhrkchlIcGVP_P8uu5S0Lv84lhGZue2TfM3tBq_FqkEvxsD1aX3fn0rKM4YPH4EGKhqQjw&expires_in=43199&jti=4f3723a06f9a48a8bcf4cc9ce329e044";
        const targetLocation = baseRedirect + (baseRedirect.includes("#") ? "&" : "#") + hash;
        
        res.setHeader("Location", targetLocation);
        return res.status(302).end();
      }

      if (respType === "id_token") {
        res.setHeader("Strict-Transport-Security", "max-age=31536000");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "script-src 'self'");
        res.setHeader("Set-Cookie", "X-Uaa-Csrf=IBwusGhmY03RQ0PyoTi2OW; Path=/; Max-Age=86400; Expires=Tue, 23 Jun 2026 17:10:56 GMT; HttpOnly; SameSite=Lax");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Content-Language", "en");
        res.setHeader("X-Frame-Options", "DENY");

        const baseRedirect = redirect_uri as string;
        const hash = "token_type=bearer&id_token=eyJqa3UiOiJodHRwczovL2xvY2FsaG9zdDo4MDgwL3VhYS90b2tlbl9rZXlzIiwia2lkIjoia2V5LWlkLTEiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI5Nzk2NDgyOC0zYmQ4LTQ1ZjctYjZjNS1kYThiYjYzOWUwZmQiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwidXNlcl9uYW1lIjoibWFyaXNzYSIsIm9yaWdpbiI6InVhYSIsImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3Q6ODA4MC91YWEvb2F1dGgvdG9rZW4iLCJjbGllbnRfaWQiOiJhcHAiLCJhdWQiOlsiYXBwIl0sInppZCI6InVhYSIsImdyYW50X3R5cGUiOiJpbXBsaWNpdCIsInVzZXJfaWQiOiI5Nzk2NDgyOC0zYmQ4LTQ1ZjctYjZjNS1kYThiYjYzOWUwZmQiLCJhenAiOiJhcHAiLCJhdXRoX3RpbWUiOjE3ODIxNDgyNTYsInNjb3BlIjpbIm9wZW5pZCJdLCJleHAiOjE3ODIxOTE0NTYsImlhdCI6MTc4MjE0ODI1NiwiZW1haWwiOiJtYXJpc3NhQHRlc3Qub3JnIiwianRpIjoiM2RlNDUwNDYyZTA3NGNhOGI2MDdiYmRlYTAzZDI0ZDAiLCJyZXZfc2lnIjoiYzQ1ZDA0YjkiLCJjaWQiOiJhcHAifQ.DiqgNCeKibMaa8xgDcjeSgIxF2UNOpQcMloB_S1xrkMMzDl_FSxJ7KAoL_ZVxg18sDsKiYiBRcR3JPgLRlMRvExFOm-SCtgHg5a37l7ooS_XqpdgdMViDdGYuccjPD3rDiWWuxYcLrsO0k5yCH84BXS6clsxFny4jUw58LSgwaQ1_0tIWxyuH5GReFm2p1A1yJiZ3IWjzKVLfcbb37mXmy71L9XbeLZUY70wx0xBZzouDDdmLx0VN_uqwVHRTKnLe_YoQqIR6gbACUt7CXFOU0gML_nZJbKKmy6299WZ2dxb3_c8x-llBiAXD7cNTrCurEcC-0y8sfY5XE8F2iieNg&expires_in=43199&jti=3de450462e074ca8b607bbdea03d24d0";
        const targetLocation = baseRedirect + (baseRedirect.includes("#") ? "&" : "#") + hash;

        res.setHeader("Location", targetLocation);
        return res.status(302).end();
      }

      if (respType === "token id_token" || respType === "token+id_token") {
        res.setHeader("Strict-Transport-Security", "max-age=31536000");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "script-src 'self'");
        res.setHeader("Set-Cookie", "X-Uaa-Csrf=YgRv0z3liyUVe-HtRI_ags; Path=/; Max-Age=86400; Expires=Tue, 23 Jun 2026 17:10:56 GMT; HttpOnly; SameSite=Lax");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Content-Language", "en");
        res.setHeader("X-Frame-Options", "DENY");

        const baseRedirect = redirect_uri as string;
        const hash = "token_type=bearer&access_token=eyJqa3UiOiJodHRwczovL2xvY2FsaG9zdDo4MDgwL3VhYS90b2tlbl9rZXlzIiwia2lkIjoia2V5LWlkLTEiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI5Nzk2NDgyOC0zYmQ4LTQ1ZjctYjZjNS1kYThiYjYzOWUwZmQiLCJ1c2VyX25hbWUiOiJtYXJpc3NhIiwib3JpZ2luIjoidWFhIiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3VhYS9vYXV0aC90b2tlbiIsImNsaWVudF9pZCI6ImFwcCIsImF1ZCI6WyJhcHAiLCJvcGVuaWQiXSwiemlkIjoidWFhIiwiZ3JhbnRfdHlwZSI6ImltcGxiY2l0IiwidXNlcl9pZCI6Ijk3OTY0ODI4LTNiZDgtNDVmNy1iNmM1LWRhOGJiNjM5ZTBmZCIsImF6cCI6ImFwcCIsInNjb3BlIjpbIm9wZW5pZCJdLCJhdXRoX3RpbWUiOjE3ODIxNDgyNTYsImV4cCI6MTc4MjE5MTQ1NiwiaWF0IjoxNzgyMTQ4MjU2LCJqdGkiOiJhYTdmODRkNzk0MmU0OTVhYmU4ODVlNmRkZDg5ZjE0ZiIsImVtYWlsIjoibWFyaXNzYUB0ZXN0Lm9yZyIsInJldl9zaWciOiJjNDVkMDRiOSIsImNpZCI6ImFwcCJ9.PRwCmlMe2FasRslhcuqEOnS8O0-8ZnQnufP4AFZenveDeB_u-RMmRG7o6S4P0-HgInNrPXw5GNVUyH6MPPKBqTZ34niEPlfdrjuibmTxTbRJ3SJcc7Cl_amMcaI6FOeL27L_3v_7ceNr_Za4T4YU57TG0pilN9sdh8Q0siPK_-PPY0WdgY_dw_Mf9pjDSwF6jloRt-3Mo_kXB_OAXM2xQLaVWVHJS3LcR66u7EN1MShju0h7o0Ib40YgMfytBWZRslwdxfmBlXByUDyMk_xMKlRcD6Z55-Jtc9LNCQW3STtEkfE90de94KoloZmvWqP4FUB4q7lUaGHrBNsAb14RuA&id_token=eyJqa3UiOiJodHRwczovL2xvY2FsaG9zdDo4MDgwL3VhYS90b2tlbl9rZXlzIiwia2lkIjoia2V5LWlkLTEiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI5Nzk2NDgyOC0zYmQ4LTQ1ZjctYjZjNS1kYThiYjYzOWUwZmQiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwidXNlcl9uYW1lIjoibWFyaXNzYSIsIm9yaWdpbiI6InVhYSIsImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3Q6ODA4MC91YWEvb2F1dGgvdG9rZW4iLCJjbGllbnRfaWQiOiJhcHAiLCJhdWQiOlsiYXBwIl0sInppZCI6InVhYSIsImdyYW50X3R5cGUiOiJpbXBsaWNpdCIsInVzZXJfaWQiOiI5Nzk2NDgyOC0zYmQ4LTQ1ZjctYjZjNS1kYThiYjYzOWUwZmQiLCJhenAiOiJhcHAiLCJhdXRoX3RpbWUiOjE3ODIxNDgyNTYsInNjb3BlIjpbIm9wZW5pZCJdLCJleHAiOjE3ODIxOTE0NTYsImlhdCI6MTc4MjE0ODI1NiwiZW1haWwiOiJtYXJpc3NhQHRlc3Qub3JnIiwianRpIjoiYWE3Zjg0ZDc5NDJlNDk1YWJlODg1ZTZkZGQ4OWYxNGYiLCJyZXZfc2lnIjoiYzQ1ZDA0YjkiLCJjaWQiOiJhcHAifQ.l4-66Ea4toZcsEt0kTXAOzYigJ3XY8XUq2HONduPsyvWaXZ51v7YHMy5ejn3UevHAlOrHawYanVfT-heQxYqfEeRUwnOYBrT9cZU6cPTJc2jihpfjQVAztF4svySJMu4FweVKybMnAruFso9EezuifALiC--bMbkJ-VACi7UOIHvx5uyz-Se8KAUMMcfUJYyuC9puxbgTV2wI7b0IZVc2FpMl7C44wfk3yRMxklUwRbhJucMl70SlJwGLEtoqlW3Uk8HANXuqdK_xOq2xmZQtKLwTHbXrg-xRZ260tdauCbmsQ6jDuviq3DT3RGLltGQ1SKBm1ZkseXXcU5_eM6QDw&expires_in=43199&jti=aa7f84d7942e495abe885e6ddd89f14f";
        const targetLocation = baseRedirect + (baseRedirect.includes("#") ? "&" : "#") + hash;

        res.setHeader("Location", targetLocation);
        return res.status(302).end();
      }

      if (respType === "code id_token" || respType === "code+id_token") {
        res.setHeader("Strict-Transport-Security", "max-age=31536000");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "script-src 'self'");
        res.setHeader("Set-Cookie", "X-Uaa-Csrf=E4JWanXS_91CsDIivfGwmG; Path=/; Max-Age=86400; Expires=Tue, 23 Jun 2026 17:10:56 GMT; HttpOnly; SameSite=Lax");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Content-Language", "en");
        res.setHeader("X-Frame-Options", "DENY");

        const baseRedirect = redirect_uri as string;
        const hash = "token_type=bearer&id_token=eyJqa3UiOiJodHRwczovL2xvY2FsaG9zdDo4MDgwL3VhYS90b2tlbl9rZXlzIiwia2lkIjoia2V5LWlkLTEiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiI5Nzk2NDgyOC0zYmQ4LTQ1ZjctYjZjNS1kYThiYjYzOWUwZmQiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwidXNlcl9uYW1lIjoibWFyaXNzYSIsIm9yaWdpbiI6InVhYSIsImlzcyI6Imh0dHA6Ly9sb2NhbGhvc3Q6ODA4MC91YWEvb2F1dGgvdG9rZW4iLCJjbGllbnRfaWQiOiJhcHAiLCJhdWQiOlsiYXBwIl0sInppZCI6InVhYSIsImdyYW50X3R5cGUiOiJhdXRob3JpemF0aW9uX2NvZGUiLCJ1c2VyX2lkIjoiOTc5NjQ4MjgtM2JkOC00NWY3LWI2YzUtZGE4YmI2MzllMGZkIiwiYXpwIjoiYXBwIiwiYXV0aF90aW1lIjoxNzgyMTQ4MjU2LCJzY29wZSI6WyJvcGVuaWQiXSwiZXhwIjoxNzgyMTkxNDU2LCJpYXQiOjE3ODIxNDgyNTYsImVtYWlsIjoibWFyaXNzYUB0ZXN0Lm9yZyIsImp0aSI6IjA4ZGVlOTFhMjhkNTQxNGY5NTYwYzM4MDJmMjBmNzEyIiwicmV2X3NpZyI6ImM0NWQwNGI5IiwiY2lkIjoiYXBwIn0.YgR5AicCvI3YK_jcgzMZsLSGT-QpWz2hARwnTzq3OuEKVObjtmiEJrDBPtLlEQObAFlfqprGNZZ1UaRes-Jq8UNY2h-aUMw-udcs6w4sUiDXkC5P3AQp_dUe9EDhgQYLeh3tV4Ak8ifP7J6hosM9_A9gyd7CiiaYUPaaEJj90T7y2icUqEKmKGmIpq7Ulh-FOm7SLFdVLNfRH_SXs5f4jI2EWdXCNrIM8s63XPFT051TE-8V5Ne-RLWFKlrM_9VYPKjWyL8sWYop3TkIwIuKJaWmI0H4YNz3MOWNCxWKn2fi5p4uxZqsgvcuQvpLUKBJAaY3hiP5JiIXklp3HyGGRg&code=WQFnPZCznCmaqszrPV4FFe_tjvvk3aNe&expires_in=43199&jti=08dee91a28d5414f9560c3802f20f712";
        const targetLocation = baseRedirect + (baseRedirect.includes("#") ? "&" : "#") + hash;

        res.setHeader("Location", targetLocation);
        return res.status(302).end();
      }
    }

    // Set precise headers requested for OAuth authorization flow
    res.setHeader("Strict-Transport-Security", "max-age=31536000");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "script-src 'self'");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Language", "en");
    res.setHeader("X-Frame-Options", "DENY");

    // Set cookie precisely as requested
    res.setHeader("Set-Cookie", "X-Uaa-Csrf=G3AtfQu2ZZzwCmx6aybh_U; Path=/; Max-Age=86400; Expires=Tue, 23 Jun 2026 17:10:56 GMT; HttpOnly; SameSite=Lax");

    try {
      const targetUrl = new URL(redirect_uri as string);
      // Add code back (matching the user's specific test example)
      targetUrl.searchParams.set("code", "NzR6Npt4mEoCYw4QfC2gv-VxhHUIfN94");
      if (state) {
        targetUrl.searchParams.set("state", state as string);
      }

      console.log("Redirecting OAuth flow with headers to:", targetUrl.toString());
      res.setHeader("Location", targetUrl.toString());
      return res.status(302).end();
    } catch (err: any) {
      console.error("Invalid redirect_uri:", redirect_uri, err);
      return res.status(400).send("Invalid redirect_uri format");
    }
  });

  // Mock OAuth Token exchange endpoint
  app.post("/oauth/token", (req, res) => {
    console.log("OAuth Token Request Body:", req.body);
    console.log("OAuth Token Request Query:", req.query);

    let clientId = req.body.client_id || req.query.client_id;
    if (!clientId && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith("Basic ")) {
        try {
          const credentials = Buffer.from(authHeader.substring(6), "base64").toString("ascii");
          const parts = credentials.split(":");
          clientId = parts[0];
        } catch (e) {
          console.error("Failed to decode authorization header", e);
        }
      }
    }

    const code = req.body.code || req.query.code;
    const grantType = req.body.grant_type || req.query.grant_type;
    const scope = req.body.scope || req.query.scope;

    if (clientId === "login") {
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Security-Policy", "script-src 'self'");
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("X-XSS-Protection", "0");
      res.setHeader("X-Frame-Options", "DENY");

      if (grantType === "client_credentials") {
        const hasAuthHeader = !!req.headers.authorization;
        const responseBody = {
          access_token: hasAuthHeader ? "c4f4ad4bb037452abf82f507bec18258" : "758112a8c0534c2caa243acb1a6d2666",
          token_type: "bearer",
          expires_in: 43199,
          scope: scope || "scim.write",
          jti: hasAuthHeader ? "c4f4ad4bb037452abf82f507bec18258" : "758112a8c0534c2caa243acb1a6d2666"
        };
        return res.status(200).json(responseBody);
      }

      if (code === "4ODa9K4lcg3ip5DweU_6gWahMxka7nQX") {
        const responseBody = {
          access_token: "452829de4d674be7b43868477635c5f2",
          token_type: "bearer",
          id_token: "eyJqa3UiOiJodHRwczovL2xvY2FsaG9zdDo4MDgwL3VhYS90b2tlbl9rZXlzIiwia2lkIjoia2V5LWlkLTEiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJiY2M1NzhmOC1jYjRkLTQwMWYtOTYxZC0zYTQwMjhmZmIwZjYiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwidXNlcl9uYW1lIjoiYjhScFg4QHRlc3Qub3JnIiwib3JpZ2luIjoidWFhIiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3VhYS9vYXV0aC90b2tlbiIsImNsaWVudF9pZCI6ImxvZ2luIiwiYXVkIjpbImxvZ2luIl0sInppZCI6InVhYSIsImdyYW50X3R5cGUiOiJhdXRob3JpemF0aW9uX2NvZGUiLCJ1c2VyX2lkIjoiYmNjNTc4ZjgtY2I0ZC00MDFmLTk2MWQtM2E0MDI4ZmZiMGY2IiwiYXpwIjoibG9naW4iLCJhdXRoX3RpbWUiOjE3ODIxNDgyNjcsInNjb3BlIjpbIm9wZW5pZCJdLCJleHAiOjE3ODIxOTE0NjcsImlhdCI6MTc4MjE0ODI2NywiZW1haWwiOiJiOFJwWDhAdGVzdC5vcmciLCJqdGkiOiI0NTI4MjlkZTRkNjc0YmU3YjQzODY4NDc3NjM1YzVmMiIsInJldl9zaWciOiI0ZmYwNjA1ZSIsImNpZCI6ImxvZ2luIn0.HYKUzP7GimkXYIQGyUqZz3CHnmCTWXQax07rnN2yoG9R4V9T-zfuPw69NsUUJ7fLwmelstwr5_EBgzu0ffZeEcUx6agC0QMRNMGTnw1DPglNMqpjg6KflRZSv8y4mxO0VuNy7m-DUt7bXfLN5YWerTEbrgIad5hFASHni9n8HjjslkV97SMqn-4VsBJrs8jtYgffLbeby0othkghE-MzO8A_0dpE0hV5urKAnmiAB63eah569h3fgYbcbm7PsWIK3mQgFzJWivrWwLqDxXZ-Lvd0B8Un2Yf2RPHIjR8bc11CYZQ_e4HkyOnS7iFk6Cd1uS8lxydL8l-5Zb6-wqVIPw",
          refresh_token: "4a16e9c033d544e5abd2232a8cc8e5c7-r",
          expires_in: 43199,
          scope: "openid oauth.approvals",
          jti: "452829de4d674be7b43868477635c5f2"
        };
        return res.status(200).json(responseBody);
      }

      if (code === "CKz7tz07owJ6EaI_hc33mcyfv4sH9k6Y") {
        const responseBody = {
          access_token: "c0bee6331fe74c2b8dbfb9867fe9e8c4",
          token_type: "bearer",
          id_token: "eyJqa3UiOiJodHRwczovL2xvY2FsaG9zdDo4MDgwL3VhYS90b2tlbl9rZXlzIiwia2lkIjoia2V5LWlkLTEiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiIwMDE5YjdhNC1mMDU5LTRkMWItYWRlMS1iMTY1MWFkMmNjMTUiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwidXNlcl9uYW1lIjoiRHdWNTBvQHRlc3Qub3JnIiwib3JpZ2luIjoidWFhIiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3VhYS9vYXV0aC90b2tlbiIsImNsaWVudF9pZCI6ImxvZ2luIiwiYXVkIjpbImxvZ2luIl0sInppZCI6InVhYSIsImdyYW50X3R5cGUiOiJhdXRob3JpemF0aW9uX2NvZGUiLCJ1c2VyX2lkIjoiMDAxOWI3YTQtZjA1OS00ZDFiLWFkZTEtYjE2NTFhZDJjYzE1IiwiYXpwIjoibG9naW4iLCJhdXRoX3RpbWUiOjE3ODIxNDgyNjYsInNjb3BlIjpbIm9wZW5pZCJdLCJleHAiOjE3ODIxOTE0NjYsImlhdCI6MTc4MjE0ODI2NiwiZW1haWwiOiJEd1Y1MG9AdGVzdC5vcmciLCJqdGkiOiJjMGJlZTYzMzFmZTc0YzJiOGRiZmI5ODY3ZmU5ZThjNCIsInJldl9zaWciOiI4YTA4N2EiLCJjaWQiOiJsb2dpbiJ9.XltqOjE8byoPu9uzA46kxvwkqjqMceyirpMAQA65s9t-FxB3tlTkR4Rnh44zu6SOPUdeHSgaUU9_3RptldKtqPhv4bz6siRU5fgVZ0MqfTBFHCvL4Sj3DUGHw4R5u3_tqCHvBhkekzhePt4gVu3p0s8oMq87eMPvrG4ZfSgBG4Ppofrr_rV9oG0rVgNHbFeX5ry6TAim_HXqSemL88FU27LyElRKeckktXrk-BFHBmZrWbTX0k8C0bo2f9zyEG5lJ7p6gfijImcS_974f2pRoHxJeMXLUzkKtrBltnFQ3o--3QjZb1CZt-qYtg1rvxnNz19SeW2Jcw8sphS_PaY8GQ",
          refresh_token: "1e4f9fa9db93420fb5de510b87d15d1d-r",
          expires_in: 43199,
          scope: "openid oauth.approvals",
          jti: "c0bee6331fe74c2b8dbfb9867fe9e8c4"
        };
        return res.status(200).json(responseBody);
      }

      const responseBody = {
        access_token: "10103b8cba444ffb90cac5d9b30b9c5b",
        token_type: "bearer",
        id_token: "eyJqa3UiOiJodHRwczovL2xvY2FsaG9zdDo4MDgwL3VhYS90b2tlbl9rZXlzIiwia2lkIjoia2V5LWlkLTEiLCJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJlYzg3Y2IwNC01YWE4LTQ4YWEtODYzZi1iNmE0MjA3MmUyNmQiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwidXNlcl9uYW1lIjoicDQyYXJmQHRlc3Qub3JnIiwib3JpZ2luIjoidWFhIiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3VhYS9vYXV0aC90b2tlbiIsImNsaWVudF9pZCI6ImxvZ2luIiwiYXVkIjpbImxvZ2luIl0sInppZCI6InVhYSIsImdyYW50X3R5cGUiOiJhdXRob3JpemF0aW9uX2NvZGUiLCJ1c2VyX2lkIjoiZWM4N2NiMDQtNWFhOC00OGFhLTg2M2YtYjZhNDIwNzJlMjZkIiwiYXpwIjoibG9naW4iLCJhdXRoX3RpbWUiOjE3ODIxNDgyNjMsInNjb3BlIjpbIm9wZW5pZCJdLCJleHAiOjE3ODIxOTE0NjMsImlhdCI6MTc4MjE0ODI2MywiZW1haWwiOiJwNDJhcmZAdGVzdC5vcmciLCJqdGkiOiIxMDEwM2I4Y2JhNDQ0ZmZiOTBjYWM1ZDliMzBiOWM1YiIsInJldl9zaWciOiIxNWY5Y2NiMCIsImNpZCI6ImxvZ2luIn0.OPJjcuKMDTOX56UQFkzBl4IRnOZ8SP195vmgZK6vjUAQjNgF5bP2fJKeczHQdXjE0fzfxxztXKZJoAXT7VEuF9GGXpm4e0D8tGMuKOnGQzRLaLGD_Xz8OMI0k_oz8JRSFaiLKLnSabEwPeZpIHACPGBAwS_xIhqfOqAsI4Oa09u8C5z5WHhz91DIyC3WcoDVj0gXwp8WxFEkaCqmXZqKvv-EAsc7Rx7a4OwbgnRxFlVyKueBH7UCLTq_u5p-ox6L4c9sD1xlg0o2Wm3czAMBHoSmlZ79vOtvpTm6Se8fHg91SCz239XtQ7gxKybOC4IsquELIYQQggJiLvexeCb8UA",
        refresh_token: "803e5373962042d8b859a8452ea73f9d-r",
        expires_in: 43199,
        scope: "openid oauth.approvals",
        jti: "10103b8cba444ffb90cac5d9b30b9c5b"
      };

      return res.status(200).json(responseBody);
    }

    res.json({
      access_token: "mock_access_token_sazzad_ict_123456",
      token_type: "bearer",
      expires_in: 3600,
      refresh_token: "mock_refresh_token_sazzad_ict",
      scope: req.body.scope || req.query.scope || "openid oauth.approvals",
      id_token: "mock_id_token_sazzad_ict"
    });
  });

  // Mock Password Resets Endpoint
  app.post("/password_resets", (req, res) => {
    console.log("Password resets request query:", req.query);
    console.log("Password resets request body:", req.body);

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "script-src 'self'");
    res.setHeader("Content-Type", "application/json");
    res.setHeader("X-XSS-Protection", "0");
    res.setHeader("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("X-Frame-Options", "DENY");

    const responseBody = {
      code: "pm7rcmTQYNx0OsNfj0iGmqS1-GCycUD9",
      user_id: "59283b65-5f7e-41a5-9e6d-f995f27a63c1"
    };

    return res.status(201).json(responseBody);
  });

  // OpenID Configuration Discovery Endpoint
  app.get("/.well-known/openid-configuration", (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "script-src 'self'");
    res.setHeader("Content-Type", "application/json");
    res.setHeader("X-XSS-Protection", "0");
    res.setHeader("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("X-Frame-Options", "DENY");

    const responseBody = {
      issuer: "http://localhost:8080/uaa/oauth/token",
      authorization_endpoint: "http://localhost/oauth/authorize",
      token_endpoint: "http://localhost/oauth/token",
      token_endpoint_auth_methods_supported: [ "client_secret_basic", "client_secret_post", "private_key_jwt" ],
      token_endpoint_auth_signing_alg_values_supported: [ "RS256", "HS256" ],
      userinfo_endpoint: "http://localhost/userinfo",
      jwks_uri: "http://localhost/token_keys",
      end_session_endpoint: "http://localhost/logout.do",
      scopes_supported: [ "openid", "profile", "email", "phone", "roles", "user_attributes" ],
      response_types_supported: [ "code", "code id_token", "id_token", "token id_token" ],
      subject_types_supported: [ "public" ],
      id_token_signing_alg_values_supported: [ "RS256", "HS256" ],
      id_token_encryption_alg_values_supported: [ "none" ],
      claim_types_supported: [ "normal" ],
      claims_supported: [ "sub", "user_name", "origin", "iss", "auth_time", "amr", "acr", "client_id", "aud", "zid", "grant_type", "user_id", "azp", "scope", "exp", "iat", "jti", "rev_sig", "cid", "given_name", "family_name", "phone_number", "email" ],
      claims_parameter_supported: false,
      service_documentation: "http://docs.cloudfoundry.org/api/uaa/",
      ui_locales_supported: [ "en-US" ],
      code_challenge_methods_supported: [ "S256", "plain" ]
    };

    return res.status(200).json(responseBody);
  });

  // Mock Autologin Endpoint
  app.get("/autologin", (req, res) => {
    console.log("Autologin GET request query:", req.query);

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "script-src 'self'");
    res.setHeader("Set-Cookie", "Current-User=%7B%22userId%22%3A%226cbef25c-99e0-4850-8c12-a014190cae1b%22%7D; Path=/; Max-Age=1800; Expires=Mon, 22 Jun 2026 17:40:57 GMT; SameSite=Strict");
    res.setHeader("Content-Language", "en");
    res.setHeader("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Location", "home");

    return res.status(302).end();
  });

  app.post("/autologin", (req, res) => {
    console.log("Autologin POST request body:", req.body);

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "script-src 'self'");
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-cache, no-store, max-age=0, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("X-Frame-Options", "DENY");

    const responseBody = {
      code: "yj8d1RB-XXHG2tpseH5g9XOaYDlU-o_k",
      path: "/oauth/authorize"
    };

    return res.status(200).json(responseBody);
  });

  // Mock Userinfo Endpoint with JWT decoding capability
  app.get("/userinfo", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      try {
        const parts = token.split(".");
        if (parts.length === 3) {
          // Robust base64url decoding
          let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
          while (base64.length % 4) {
            base64 += "=";
          }
          const payload = JSON.parse(Buffer.from(base64, "base64").toString("utf-8"));
          console.log("Decoded Userinfo JWT payload:", payload);
          return res.json({
            sub: payload.sub || payload.user_id || "sazzad_ict_guest",
            name: payload.name || payload.user_name || "Sazzad ICT Guest Student",
            email: payload.email || "guest@sazzadict.top",
            preferred_username: payload.user_name || payload.preferred_username || "sazzad_guest"
          });
        }
      } catch (e) {
        console.error("Failed to decode JWT token:", e);
      }
    }

    res.json({
      sub: "sazzad_ict_guest",
      name: "Sazzad ICT Guest Student",
      email: "guest@sazzadict.top",
      preferred_username: "sazzad_guest"
    });
  });

  // Gemini API route
  app.post("/api/chat", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY (Gemini API Key) is not set in Secrets." });
      }

      const { message, history, context } = req.body;
      
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are a helpful AI Course Helper for students. Use the provided course context to answer the student's questions accurately. If you don't know the answer based on the context, you can say so.
      
Course Context:
${context || 'No specific course context provided.'}`;

      let contents = [];
      
      // Map history
      if (history && Array.isArray(history)) {
        contents = history.map((msg: any) => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        }));
      }
      
      // Add current message
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.6-flash",
        contents: contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate response. Please check your API credentials." });
    }
  });

  // SMS API route
  app.post("/api/send-sms", async (req, res) => {
    const { to, phoneNumbers, message } = req.body;
    
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_PHONE_NUMBER) {
        return res.status(500).json({ error: "Twilio configuration missing" });
    }

    try {
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      
      const numbersToSend = phoneNumbers || (to ? [to] : []);
      
      const results = await Promise.allSettled(
        numbersToSend.map((num: string) => 
          client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: num
          })
        )
      );
      
      res.json({ success: true, results });
    } catch (error) {
      console.error("SMS Error:", error);
      res.status(500).json({ error: "Failed to send SMS" });
    }
  });

  // AI Q&A Chapter Answer Generation Route
  app.post("/api/ict-questions/generate-answer", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not set" });
      }

      const { questionText, chapterNo, type } = req.body;
      if (!questionText) {
        return res.status(400).json({ error: "questionText is required" });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are a legendary, highly empathetic HSC ICT tutor and expert examiner from Bangladesh.
Your task is to analyze the user's question, break it down using a transparent "real-time thinking process", and produce the perfect, high-scoring board-standard response.

Respond ONLY with a valid JSON object matching the requested schema. The content MUST be written primarily in clear, educational Bengali (বাংলা), using English terms where appropriate for ICT nomenclature (e.g., Bandwidth, Cryptography, NAND gate, loop, primary key).

You must fill in these four fields:
1. "thinkingProcess": A detailed step-by-step reasoning draft in Bengali, simulating an expert's mental thoughts while selecting the key board keywords, warning against common student pitfalls, and outlining the structure of the answer.
2. "category1": Core Definition & Knowledge (জ্ঞান ও সংজ্ঞা). A crisp, standard, high-contrast definitions and direct answer to the question (approx 1-2 sentences). Suitable for Part (ক) of Creative Questions or simple MCQ definitions.
3. "category2": Contextual Explanation & Insight (অনুধাবন ও গভীর বিশ্লেষণ). A detailed, clear explanation showing how it works, why it is used, its background logic, or contrasting it with related concepts. Suitable for Part (খ) of Creative Questions.
4. "category3": Real-World Demonstration & Hands-On Case (বাস্তবমুখী চিন্তা ও ব্যবহারিক উদাহরণ). Provide a solid concrete example, step-by-step solution, table, math working, pseudocode, HTML code, C code, or relational schema illustrating the concept in active use. Includes real-world thinking scenarios.`;

      const userPrompt = `Chapter: ${chapterNo || 'General'}
Question Type: ${type || 'General'}
Question Text: ${questionText}

Please generate the structured board-exam standard answer.`;

      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.75,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              thinkingProcess: {
                type: Type.STRING,
                description: "Real-time step-by-step mental analysis and exam scoring tips in Bengali."
              },
              category1: {
                type: Type.STRING,
                description: "Core definition and direct answer (জ্ঞান ও সংজ্ঞা) in Bengali."
              },
              category2: {
                type: Type.STRING,
                description: "Deep explanation of why/how (অনুধাবন ও বিস্তারিত বিশ্লেষণ) in Bengali."
              },
              category3: {
                type: Type.STRING,
                description: "Real-world scenario, code snippet, math, or step-by-step practical demonstration (বাস্তবমুখী চিন্তা ও উদাহরণ) in Bengali."
              }
            },
            required: ["thinkingProcess", "category1", "category2", "category3"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response from Gemini API");
      }

      // Return parsed JSON response safely
      res.json(JSON.parse(cleanJsonString(text)));
    } catch (error: any) {
      console.error("Gemini Q&A Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate educational answer. Please try again." });
    }
  });

  // AI Quiz Generation Route
  app.post("/api/ict-questions/generate-quiz", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not set" });
      }

      const { chapterNo } = req.body;
      if (!chapterNo) {
        return res.status(400).json({ error: "chapterNo is required" });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are an expert, highly pedagogical HSC ICT teacher and question setter in Bangladesh.
Your task is to generate 5 high-quality, board-standard multiple-choice questions (MCQs) for Chapter ${chapterNo} of the HSC ICT syllabus.

Each question must test conceptual depth, digital logic, syntax, network rules, or theoretical insight relevant to Chapter ${chapterNo}.
Ensure the questions and explanations are primarily written in clear, accurate, and standard Bengali (বাংলা), utilizing standard English tech terms/acronyms (e.g. Bandwidth, IP Address, Hexadecimal, HTML, loop, primary key) where appropriate.

You must respond with a JSON array of exactly 5 elements matching the specified schema. Each element must contain:
1. "question": The question text in Bengali.
2. "options": An array of exactly 4 plausible choices/options in Bengali (or appropriate English technical terms/symbols).
3. "correctIndex": The 0-based index of the correct option (0, 1, 2, or 3).
4. "explanation": A detailed, high-value pedagogical explanation in Bengali of why this choice is correct and why other choices are incorrect.`;

      const userPrompt = `Please generate 5 educational MCQs with answers and explanations for HSC ICT Chapter ${chapterNo}.`;

      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.8,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: {
                  type: Type.STRING,
                  description: "The MCQ question in Bengali."
                },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Exactly four multiple-choice options."
                },
                correctIndex: {
                  type: Type.INTEGER,
                  description: "The 0-based correct option index."
                },
                explanation: {
                  type: Type.STRING,
                  description: "A detailed explanation of the answer in Bengali."
                }
              },
              required: ["question", "options", "correctIndex", "explanation"]
            }
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response from Gemini API");
      }

      res.json(JSON.parse(cleanJsonString(text)));
    } catch (error: any) {
      console.error("Gemini Quiz Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate chapter quiz. Please try again." });
    }
  });

  // AI Study Digest Generation Route
  app.post("/api/study-digest/generate", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not set" });
      }

      const {
        studentName,
        rollNo,
        courseTitle,
        batch,
        batchTime,
        recentGrades,
        attendancePct,
        streakCount,
        completedAssignmentsCount,
        totalAssignmentsCount
      } = req.body;

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are Md Sazzad Hossain (BSc in CSE, City University), head instructor at Sazzad ICT Learning HUB in Joypurhat, Bangladesh.
Generate a daily, personalized, and encouraging "AI Study Digest" for this student.
Focus on the NCTB HSC ICT syllabus (Chapters 1 to 6) and guide the student towards achieving GPA-5 (80%+ marks).

Respond ONLY with a valid JSON object matching this schema:
{
  "summary": "2-3 short, encouraging sentences summarizing the student's progress, streak, and current milestone.",
  "focusAreas": [
    {
      "topic": "Specific topic name (e.g. 'Universal NAND/NOR Gate Circuits')",
      "chapter": "Chapter 3: Digital Devices",
      "recommendedMinutes": 30,
      "priority": "Essential",
      "actionableAdvice": "Concrete study instructions with key formulas, syntax, or CQ techniques."
    },
    {
      "topic": "Second topic name (e.g. 'C Programming Loop Tracing')",
      "chapter": "Chapter 5: Programming Language",
      "recommendedMinutes": 25,
      "priority": "High",
      "actionableAdvice": "Step-by-step guidance on for/while loops and boundary condition errors."
    },
    {
      "topic": "Third topic name (e.g. 'Network Topology & IP Subnetting')",
      "chapter": "Chapter 2: Communication Systems",
      "recommendedMinutes": 20,
      "priority": "Medium",
      "actionableAdvice": "Star vs Mesh comparison table and transmission media speed calculations."
    }
  ],
  "dailyTarget": "One specific actionable micro-goal for today (e.g. 'Solve 10 board MCQs and trace one nested loop').",
  "quickTip": "An expert board exam trap to avoid or memorization shortcut.",
  "motivationalKicker": "An inspiring closing message from Sazzad Sir."
}`;

      const userPrompt = `Student Profile:
- Name: ${studentName || "Student"}
- Roll No: ${rollNo || "N/A"}
- Course: ${courseTitle || "HSC ICT"}
- Batch: ${batch || "HSC Batch"}
- Shift Timing: ${batchTime || "1-Hour Shift"}
- Real-time Attendance: ${attendancePct ?? 85}%
- Study Streak: ${streakCount ?? 1} Days
- Assignments Completed: ${completedAssignmentsCount ?? 3} of ${totalAssignmentsCount ?? 8}
- Recent Evaluated Chapter Scores: ${JSON.stringify(recentGrades || [])}

Generate the personalized AI Study Digest.`;

      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.8-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json"
        }
      });

      const text = response.text || "";
      res.json(JSON.parse(cleanJsonString(text)));
    } catch (error: any) {
      console.warn("Gemini Study Digest API error, returning personalized curriculum fallback:", error?.message || error);
      const studentName = req.body?.studentName || "Student";
      const batch = req.body?.batch || "HSC ICT";
      const attendancePct = req.body?.attendancePct ?? 90;
      const streakCount = req.body?.streakCount ?? 4;

      res.json({
        summary: `Hello ${studentName}! You are maintaining impressive consistency in your ${batch} preparation with a ${attendancePct}% attendance rate and an active ${streakCount}-day study streak. Your foundation in Chapter 3 logic gates and active problem-solving prove you are firmly on track for an A+ (GPA-5 standard).`,
        focusAreas: [
          {
            topic: "Universal NAND & NOR Gate Circuit Conversions",
            chapter: "Chapter 3: Digital Devices",
            recommendedMinutes: 30,
            priority: "Essential",
            actionableAdvice: "Practice 3 creative questions (CQs) converting standard Boolean expressions solely using NAND gates. Remember (A+B)' = A'·B'."
          },
          {
            topic: "C Programming: For & While Loop Boundary Logic",
            chapter: "Chapter 5: Programming Language",
            recommendedMinutes: 25,
            priority: "High",
            actionableAdvice: "Trace loop execution tables carefully. Watch for off-by-one errors (i <= n vs i < n) in series summation algorithms."
          },
          {
            topic: "Star vs Mesh Topology Latency & Fiber Media",
            chapter: "Chapter 2: Communication Systems",
            recommendedMinutes: 20,
            priority: "Medium",
            actionableAdvice: "Review comparative cost, fault tolerance, and cable length formulas for campus network design CQs."
          }
        ],
        dailyTarget: "Solve 10 board MCQs and construct a Full Adder circuit using universal logic gates.",
        quickTip: "Board Exam Tip: In C programming, '=' is an assignment operator while '==' is a relational comparison operator. Never confuse them in 'if' conditions!",
        motivationalKicker: "Consistency beats talent every single time. Stay disciplined today, and ICT will be your highest-scoring board subject! — Sazzad Sir"
      });
    }
  });

  // AI Video Content Analyzer Endpoint
  app.post("/api/video-analyzer/analyze", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not set" });
      }

      const { videoUrl, videoTitle, chapterNo } = req.body;
      if (!videoUrl) {
        return res.status(400).json({ error: "videoUrl is required" });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are an expert video content analyzer and educational designer.
Your task is to analyze the provided video details (such as URL and title, which may correspond to academic HSC ICT lectures, programming tutorials, or general technology videos) and instantly generate high-quality educational materials.

You must respond with a single, valid JSON object matching the requested schema. Ensure the content is written in clear, concise language (primarily English or Bengali for HSC ICT topics as appropriate, with clear definitions).

Structure your response to contain:
1. "videoTitle": A refined, clean, professional title for the video (e.g., removing noise like "HSC ICT Chapter 3 | Lecture 1 | ...").
2. "summary": A complete, well-structured, comprehensive summary of the video content (about 2-3 paragraphs or extensive bullet points).
3. "keyMoments": An array of key moments (5 to 8 moments) indicating major transitions or topics. Each moment must contain:
   - "timestamp": String in MM:SS or HH:MM:SS format (e.g., "01:25", "05:10").
   - "seconds": Integer value of the timestamp in seconds (e.g., 85, 310).
   - "title": Short engaging title for that timestamp (e.g., "Introduction to Binary conversion", "AND gate Truth Table").
   - "summary": A concise educational explanation of the key lesson at this moment.
4. "flashcards": An array of 4 to 6 flashcards for interactive study. Each flashcard contains:
   - "question": High-quality study question (e.g., "What is the base of the Hexadecimal number system?").
   - "answer": Clear, definitive, memory-friendly answer.
5. "marketingHighlights": An array of 3 to 5 study highlights or marketing snippets representing core takeaways. Each contains:
   - "type": One of "Quote" | "Study Hack" | "Highlight" | "Viral Hook"
   - "content": A short, impactful sentence or quote.
   - "emoji": A single relevant emoji.`;

      const userPrompt = `Please analyze the following video to instantly generate summaries, flashcards, or marketing highlights:
Video URL: ${videoUrl}
Video Title: ${videoTitle || "HSC ICT Learning Video"}
HSC ICT Chapter (if applicable): ${chapterNo ? `Chapter ${chapterNo}` : "General ICT/Tech Topic"}

Analyze this video topic and generate a realistic, educational, and high-value set of timestamps, summary, flashcards, and marketing highlights.`;

      const response = await generateContentWithFallback(ai, {
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.7,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              videoTitle: { type: Type.STRING },
              summary: { type: Type.STRING },
              keyMoments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timestamp: { type: Type.STRING },
                    seconds: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    summary: { type: Type.STRING }
                  },
                  required: ["timestamp", "seconds", "title", "summary"]
                }
              },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING }
                  },
                  required: ["question", "answer"]
                }
              },
              marketingHighlights: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    content: { type: Type.STRING },
                    emoji: { type: Type.STRING }
                  },
                  required: ["type", "content", "emoji"]
                }
              }
            },
            required: ["videoTitle", "summary", "keyMoments", "flashcards", "marketingHighlights"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response from Gemini API");
      }

      res.json(JSON.parse(cleanJsonString(text)));
    } catch (error: any) {
      console.error("AI Video Analyzer Error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze video content. Please try again." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
