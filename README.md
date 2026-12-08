# Visol Telegram Mini App — frontend prototype

This is a responsive Uzbek-language frontend prototype for the Visol matchmaking Mini App.

## Run locally
Open `index.html` in a browser, or deploy this folder to Vercel as a static site.

## Important status
This is a **visual prototype only**. Profile data is sample data. Telegram authentication, database storage, real photo-permission requests, messaging, moderation, subscription payments, identity/age verification, and admin tools are not connected yet. Do not use it with real users or real personal data until a secure backend is implemented.

## Next implementation steps
1. Create a Supabase project and secure database policies (RLS).
2. Add Telegram WebApp `initData` server-side validation; never trust client-provided user IDs.
3. Store private images in a private bucket and issue short-lived signed URLs only after both users consent.
4. Implement immutable birth date with a verified correction process and duplicate-account safeguards.
5. Add moderation, reporting, blocking, consent revocation, and admin audit logs.
6. Configure payment provider and subscription entitlements on the server. Confirm supported payment rules before launch.

Never put the Telegram bot token or Supabase service-role key in frontend code.
