const SITE_CONFIG = {
  // Update after the Shopify storefront is live.
  shopifyStoreUrl: "https://glfwtr.myshopify.com",
  // Formspree endpoint for pre-launch waitlist capture.
  emailCaptureEndpoint: "https://formspree.io/f/xbljankg",
  // Mailbox fallback when the API endpoint is unavailable.
  waitlistFallbackEmail: "hello@glfwater.com",
  popupDelayMs: 16000,
  popupFrequencyDays: 7,
  hydrationGuideUrl: ""
};

const shopifyLinks = document.querySelectorAll("[data-shopify-link]");
const emailForm = document.querySelector("#email-form");
const emailMessage = document.querySelector("#email-message");
const popupEmailForm = document.querySelector("#popup-email-form");
const popupEmailMessage = document.querySelector("#popup-email-message");
const popupRoot = document.querySelector("#guide-popup");
const popupCloseButton = document.querySelector("#guide-popup-close");
const popupDismissButton = document.querySelector("#guide-popup-dismiss");

const popupStateStorageKey = "glf_guide_popup_last_seen_at";
const popupSessionDismissKey = "glf_guide_popup_dismissed_session";
const popupFrequencyMs = SITE_CONFIG.popupFrequencyDays * 24 * 60 * 60 * 1000;

const setMessage = (element, type, text) => {
  if (!element) {
    return;
  }
  element.textContent = text;
  element.className = `form-message ${type}`;
};

const buildMailtoLink = ({ email, firstName, source }) => {
  const now = new Date().toISOString();
  const subject = "GLF WTR Waitlist Signup";
  const body = [
    "New waitlist signup",
    "",
    `First name: ${firstName || "(not provided)"}`,
    `Email: ${email}`,
    `Source: ${source}`,
    `Submitted at: ${now}`
  ].join("\n");
  const params = new URLSearchParams({ subject, body });
  return `mailto:${SITE_CONFIG.waitlistFallbackEmail}?${params.toString()}`;
};

const openMailtoFallback = ({ email, firstName, source }) => {
  if (!SITE_CONFIG.waitlistFallbackEmail) {
    return false;
  }
  window.location.href = buildMailtoLink({ email, firstName, source });
  return true;
};

const captureLead = async ({ email, firstName, source, endpoint }) => {
  const captureEndpoint = endpoint || SITE_CONFIG.emailCaptureEndpoint;
  const payload = {
    email,
    first_name: firstName || "",
    source,
    createdAt: new Date().toISOString()
  };

  if (!captureEndpoint) {
    return { mode: "none" };
  }

  const response = await fetch(captureEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("capture endpoint failed");
  }

  return { mode: "api" };
};

const submitEmailForm = async ({ form, messageNode, source, onSuccess }) => {
  const formData = new FormData(form);
  const email = String(formData.get("email") || "").trim();
  const firstName = String(formData.get("first_name") || "").trim();

  if (!email) {
    setMessage(messageNode, "error", "Enter a valid email address.");
    return;
  }

  try {
    const result = await captureLead({
      email,
      firstName,
      source,
      endpoint: form.getAttribute("data-endpoint") || SITE_CONFIG.emailCaptureEndpoint
    });
    form.reset();
    if (result.mode === "none") {
      setMessage(
        messageNode,
        "error",
        "Signup endpoint unavailable. Please try again in a moment."
      );
    } else {
      setMessage(messageNode, "success", "You are on the waitlist. Watch your inbox.");
    }
    if (onSuccess) {
      onSuccess();
    }
  } catch (_error) {
    const opened = openMailtoFallback({ email, firstName, source });
    if (opened) {
      setMessage(
        messageNode,
        "success",
        "Email app opened to submit your waitlist request. Send the draft to finish signup."
      );
      return;
    }
    setMessage(messageNode, "error", "Signup failed. Try again in a moment.");
  }
};

const closeGuidePopup = () => {
  if (!popupRoot) {
    return;
  }
  popupRoot.hidden = true;
  localStorage.setItem(popupStateStorageKey, String(Date.now()));
  sessionStorage.setItem(popupSessionDismissKey, "1");
};

const maybeScheduleGuidePopup = () => {
  if (!popupRoot || sessionStorage.getItem(popupSessionDismissKey) === "1") {
    return;
  }

  const lastSeenMs = Number(localStorage.getItem(popupStateStorageKey) || "0");
  const nowMs = Date.now();

  if (lastSeenMs > 0 && nowMs - lastSeenMs < popupFrequencyMs) {
    return;
  }

  window.setTimeout(() => {
    popupRoot.hidden = false;
  }, SITE_CONFIG.popupDelayMs);
};

shopifyLinks.forEach((link) => {
  link.href = SITE_CONFIG.shopifyStoreUrl;
});

emailForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  await submitEmailForm({
    form: emailForm,
    messageNode: emailMessage,
    source: "glf_landing_page"
  });
});

popupEmailForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  await submitEmailForm({
    form: popupEmailForm,
    messageNode: popupEmailMessage,
    source: "glf_popup_guide",
    onSuccess: () => {
      if (SITE_CONFIG.hydrationGuideUrl) {
        window.open(SITE_CONFIG.hydrationGuideUrl, "_blank", "noopener,noreferrer");
      }
      closeGuidePopup();
    }
  });
});

popupCloseButton?.addEventListener("click", closeGuidePopup);
popupDismissButton?.addEventListener("click", closeGuidePopup);

maybeScheduleGuidePopup();
