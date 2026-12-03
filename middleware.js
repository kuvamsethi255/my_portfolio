/* ==========================================================================
   Vercel Edge Routing Middleware — Server-Side Admin Protection
   Protects /admin, /admin.html, /admin.js, and /admin.css using HTTP Basic Auth.
   Configure ADMIN_PASSWORD (and optional ADMIN_USER) in Vercel Env Vars.
   ========================================================================== */

function safeEqual(a, b) {
  const encoder = new TextEncoder();
  const bufA = encoder.encode(String(a));
  const bufB = encoder.encode(String(b));
  const len = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < len; i++) {
    diff |= (bufA[i] || 0) ^ (bufB[i] || 0);
  }
  return diff === 0;
}

export default function middleware(request) {
  const expectedPass = typeof process !== "undefined" && process.env ? process.env.ADMIN_PASSWORD : "";
  const expectedUser =
    (typeof process !== "undefined" && process.env && process.env.ADMIN_USER) || "kuvam";

  // Fail closed if ADMIN_PASSWORD has not been configured in Vercel
  if (!expectedPass) {
    return new Response(
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Admin Locked</title></head>
      <body style="margin:0;background:#08090c;color:#f4f4f6;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;padding:24px;">
        <div style="max-width:460px;border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:28px;background:#101218;">
          <h1 style="margin:0 0 12px;font-size:1.25rem;">Admin Page Locked</h1>
          <p style="margin:0;color:#989aa6;line-height:1.6;">
            Set <code style="color:#fff;">ADMIN_PASSWORD</code> in Vercel → Project Settings → Environment Variables, then redeploy to unlock access.
          </p>
        </div>
      </body></html>`,
      {
        status: 403,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  }

  const authHeader = request.headers.get("authorization") || "";
  if (authHeader.startsWith("Basic ")) {
    try {
      const decoded = atob(authHeader.slice(6).trim());
      const colonIdx = decoded.indexOf(":");
      if (colonIdx !== -1) {
        const user = decoded.slice(0, colonIdx);
        const pass = decoded.slice(colonIdx + 1);
        if (safeEqual(user, expectedUser) && safeEqual(pass, expectedPass)) {
          return; // Authenticated: proceed to static asset
        }
      }
    } catch {
      // Invalid base64 header; fall through to 401
    }
  }

  return new Response("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Kuvam Studio Admin", charset="UTF-8"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export const config = {
  matcher: ["/admin", "/admin.html", "/admin.js", "/admin.css"],
};
