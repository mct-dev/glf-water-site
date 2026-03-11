# Email Capture Setup

Issue: GLF-49  
Last updated: 2026-03-11

## Live collection method

The landing page waitlist is wired to Formspree with a `mailto` fallback.

- Endpoint: `https://formspree.io/f/xbljankg`
- Site: `https://mct-dev.github.io/glf-water-site/`
- Forms wired:
  - Main page waitlist form (`#email-form`)
  - Popup waitlist form (`#popup-email-form`)

Both forms submit via `script.js` using JSON `POST` with `Accept: application/json`.

If the endpoint is unavailable, JS falls back to opening a pre-filled email draft to
`hello@glfwater.com` so leads can still be captured immediately without credentials.

## Captured fields

Each signup sends:

- `first_name` (optional)
- `email` (required)
- `source` (`glf_landing_page` or `glf_popup_guide`)
- `createdAt` (ISO timestamp)

## Where submissions are retrievable

Primary (when Formspree endpoint is active):

- Formspree form ID `xbljankg` -> Submissions dashboard

Fallback (active today if API endpoint is unavailable):

- `hello@glfwater.com` mailbox via user-submitted `mailto` drafts

- Dashboard path after login: Formspree -> form `xbljankg` -> Submissions
- Endpoint health check on 2026-03-11 returned `404 Form not found`, so fallback capture is enabled by default.
- Once Formspree is activated/claimed, submissions will route there automatically without code changes.

## Verification checklist

1. Open the GitHub Pages site.
2. Submit the main waitlist form with a test email.
3. Confirm either:
   - Success message: `You are on the waitlist. Watch your inbox.` (Formspree path), or
   - Success message: `Email app opened to submit your waitlist request...` (fallback path)
4. Submit the popup form and confirm the same success behavior.
5. Confirm entries appear in Formspree submissions.

## Maintenance notes

- Endpoint can be changed in one place: `SITE_CONFIG.emailCaptureEndpoint` in `script.js`.
- Fallback inbox can be changed in `SITE_CONFIG.waitlistFallbackEmail`.
- Both forms keep `action=\"mailto:...\"` for no-JS/manual fallback and `data-endpoint` for API submission.
