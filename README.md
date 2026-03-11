# GLF Water MVP Landing + Store

This is a fast, static MVP for GLF Water with:

- Brand-forward landing page and product positioning
- Mobile-optimized responsive layout
- Stripe payment-link checkout flow (configurable)
- Email capture form with API endpoint support

## Files

- `index.html` - page structure and copy
- `styles.css` - visual design and responsive behavior
- `script.js` - Stripe checkout + email form handling

## Configure Before Launch

1. Open `script.js`.
2. Replace `stripePaymentLinks` placeholder URLs with real Stripe Payment Links.
3. Choose lead capture mode:
   - Netlify Forms (default): leave `emailCaptureEndpoint` blank and deploy to Netlify.
   - Custom webhook/API: set `emailCaptureEndpoint` to your endpoint URL.

If `emailCaptureEndpoint` is blank and the form is running on Netlify, submissions are sent to Netlify Forms. Outside Netlify, blank endpoint mode falls back to browser local storage for demo use.

## Run Locally

You can use any static server. Example:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy

Deploy as static files to Vercel, Netlify, Cloudflare Pages, GitHub Pages, or S3.

### Netlify (recommended)

1. Authenticate CLI (`netlify login`) or set `NETLIFY_AUTH_TOKEN`.
2. Create/link a site: `npx netlify-cli sites:create --name <site-name>`.
3. Deploy: `npx netlify-cli deploy --prod --dir .`.

This repo includes `netlify.toml` and a Netlify form (`glf-waitlist`) in `index.html`.
