// ------------------------------------------------------------
//  GitHub OAuth callback – exchanges the `code` for an access token
//  and stores the token in an httpOnly cookie.
// ------------------------------------------------------------

import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    // 1️⃣ Get the `code` query‑parameter that GitHub sent back
    const code = req.nextUrl.searchParams.get("code");

    // No code → something went wrong, redirect with an error flag
    if (!code) {
        return NextResponse.redirect(
            new URL("/workspace?error=missing_code", req.url)
        );
    }

    // Trim and prepare env vars
    const clientId = (process.env.GITHUB_CLIENT_ID || '').trim();
    const clientSecret = (process.env.GITHUB_CLIENT_SECRET || '').trim();
    const redirectUri = (process.env.GITHUB_REDIRECT_URI || '').trim();

    console.log('GitHub env values', {
        clientIdLength: clientId.length,
        clientSecretLength: clientSecret.length,
        redirectUriLength: redirectUri.length,
    });
    console.log('GitHub token exchange request', {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET ? '[REDACTED]' : undefined,
        code,
        redirect_uri: process.env.GITHUB_REDIRECT_URI,
    });
    const tokenRes = await fetch(
        "https://github.com/login/oauth/access_token",
        {
            method: "POST",
            headers: {
                "content-type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({
                client_id: clientId,
                client_secret: clientSecret,
                code,
                redirect_uri: redirectUri,
            }),
        }
    );
    console.log('GitHub token exchange HTTP status', tokenRes.status);
    const rawBody = await tokenRes.text();
    console.log('GitHub token exchange raw response body', rawBody);

    // If the call itself fails, bail out with an error redirect
    if (!tokenRes.ok) {
        console.error('GitHub token exchange failed', {
            status: tokenRes.status,
            body: rawBody,
        });
        return NextResponse.redirect(
            new URL(
                `/workspace?error=token_exchange_failed&status=${tokenRes.status}`,
                req.url
            )
        );
    }

    // Parse token response (GitHub may return URL‑encoded string)
    let tokenData: any;
    try {
      tokenData = JSON.parse(rawBody);
    } catch (e) {
      // Fallback: parse as query string
      const params = new URLSearchParams(rawBody);
      tokenData = { access_token: params.get('access_token') };
    }
    const token = tokenData.access_token;

    // GitHub can still return an error inside the JSON body
    if (!token) {
        console.error('GitHub token missing in response', tokenData);
        return NextResponse.redirect(
            new URL("/workspace?error=token_exchange_fail", req.url)
        );
    }

    // 3️⃣ Build the response that redirects the user back to your UI
    const response = NextResponse.redirect(
        new URL("/workspace", req.url)
    );

    // 4️⃣ Store the token in a **httpOnly** cookie (secure in prod)
    response.cookies.set({
        name: "gh_token",
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: "/",
        sameSite: "lax",
    });

    return response;
}
