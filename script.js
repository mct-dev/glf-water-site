// Replace placeholder values with live Stripe links before launch.
const SITE_CONFIG = {
  stripePaymentLinks: {
    starter: "https://buy.stripe.com/test_placeholder_starter",
    weekend: "https://buy.stripe.com/test_placeholder_weekend",
    clubhouse: "https://buy.stripe.com/test_placeholder_clubhouse"
  },
  // Leave blank to use Netlify Forms when data-netlify is enabled on the form.
  // Set a full URL to post JSON to a custom endpoint instead.
  emailCaptureEndpoint: ""
};

const checkoutForm = document.querySelector("#checkout-form");
const checkoutMessage = document.querySelector("#checkout-message");
const bundleSelect = document.querySelector("#bundle");

const emailForm = document.querySelector("#email-form");
const emailMessage = document.querySelector("#email-message");

const isPlaceholderLink = (value) => /placeholder/i.test(value);
const hasNetlifyForm = emailForm?.hasAttribute("data-netlify");
const netlifyFormName = emailForm?.getAttribute("name") || "glf-waitlist";

checkoutForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const bundle = bundleSelect.value;
  const url = SITE_CONFIG.stripePaymentLinks[bundle];

  if (!url || isPlaceholderLink(url)) {
    checkoutMessage.textContent = "Stripe link not configured yet. Update SITE_CONFIG in script.js.";
    checkoutMessage.className = "form-message error";
    return;
  }

  checkoutMessage.textContent = "Redirecting to secure checkout...";
  checkoutMessage.className = "form-message success";
  window.location.href = url;
});

emailForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(emailForm);
  const email = String(formData.get("email") || "").trim();

  if (!email) {
    emailMessage.textContent = "Enter a valid email address.";
    emailMessage.className = "form-message error";
    return;
  }

  const captureEndpoint = SITE_CONFIG.emailCaptureEndpoint || (hasNetlifyForm ? "/" : "");

  if (!captureEndpoint) {
    const key = "glf_waitlist_local";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    existing.push({ email, createdAt: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(existing));
    emailForm.reset();
    emailMessage.textContent =
      "Saved locally. Configure emailCaptureEndpoint in script.js for live collection.";
    emailMessage.className = "form-message success";
    return;
  }

  try {
    const payload = {
      email,
      source: "glf_landing_page",
      createdAt: new Date().toISOString()
    };

    const useNetlifyEncoding = captureEndpoint === "/" && hasNetlifyForm;
    const response = await fetch(captureEndpoint, useNetlifyEncoding
      ? {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            "form-name": netlifyFormName,
            email: payload.email,
            source: payload.source,
            createdAt: payload.createdAt
          }).toString()
        }
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

    if (!response.ok) {
      throw new Error("capture endpoint failed");
    }

    emailForm.reset();
    emailMessage.textContent = "You are on the list. Watch your inbox.";
    emailMessage.className = "form-message success";
  } catch (_error) {
    emailMessage.textContent = "Signup failed. Try again in a moment.";
    emailMessage.className = "form-message error";
  }
});
