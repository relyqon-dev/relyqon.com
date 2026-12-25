"use strict";

document.documentElement.classList.add("has-js");

const navigation = document.querySelector(".site-nav");
const menuToggle = document.querySelector(".menu-toggle");
const menuLabel = document.querySelector(".menu-toggle-label");
const navigationLinks = document.querySelectorAll(".nav-links a");

if (navigation && menuToggle && menuLabel) {
  navigation.dataset.enhanced = "true";
  menuToggle.hidden = false;

  const closeMenu = (returnFocus) => {
    navigation.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuLabel.textContent = "Menu";

    if (returnFocus) {
      menuToggle.focus();
    }
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuLabel.textContent = isOpen ? "Menu" : "Close";
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigationLinks.forEach((link) => {
    link.addEventListener("click", () => closeMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("is-open")) {
      closeMenu(true);
    }
  });

  document.addEventListener("click", (event) => {
    if (navigation.classList.contains("is-open") && !navigation.contains(event.target)) {
      closeMenu(false);
    }
  });

  const sectionLinks = Array.from(navigationLinks).filter((link) => link.hash);
  const sectionTargets = Array.from(
    new Set(
      sectionLinks
        .map((link) => document.querySelector(link.hash))
        .filter((section) => section instanceof HTMLElement),
    ),
  );

  if ("IntersectionObserver" in window && sectionTargets.length > 0) {
    const sectionStates = new Map();
    const navigationObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => sectionStates.set(entry.target, entry));
        const visibleSections = Array.from(sectionStates.values()).filter(
          (entry) => entry.isIntersecting,
        );

        if (visibleSections.length === 0) {
          return;
        }

        const preferredPosition = window.innerHeight * 0.32;
        const activeSection = visibleSections.reduce((closest, entry) =>
          Math.abs(entry.boundingClientRect.top - preferredPosition) <
          Math.abs(closest.boundingClientRect.top - preferredPosition)
            ? entry
            : closest,
        );
        const activeHash = `#${activeSection.target.id}`;

        sectionLinks.forEach((link) => {
          if (link.hash === activeHash) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 },
    );

    sectionTargets.forEach((section) => navigationObserver.observe(section));
  }

  window.matchMedia("(min-width: 821px)").addEventListener("change", (event) => {
    if (event.matches) {
      closeMenu(false);
    }
  });
}

const serviceToggles = Array.from(document.querySelectorAll(".service-toggle"));
const setServiceExpanded = (button, expanded) => {
  const panelId = button.getAttribute("aria-controls");
  const panel = panelId ? document.getElementById(panelId) : null;

  if (!(panel instanceof HTMLElement)) {
    throw new Error(`Missing service detail panel for "${panelId}".`);
  }

  const serviceName = (button.getAttribute("aria-label") || "Show details")
    .replace(/^(show|hide)\s+/i, "")
    .replace(/\s+details$/i, "");

  button.setAttribute("aria-expanded", String(expanded));
  button.setAttribute(
    "aria-label",
    `${expanded ? "Hide" : "Show"} ${serviceName} details`,
  );
  panel.setAttribute("aria-hidden", String(!expanded));
  panel.inert = !expanded;
  panel.classList.toggle("is-open", expanded);
};

serviceToggles.forEach((button) => {
  setServiceExpanded(button, false);
  button.addEventListener("click", () => {
    const shouldExpand = button.getAttribute("aria-expanded") !== "true";

    serviceToggles.forEach((otherButton) => {
      setServiceExpanded(otherButton, otherButton === button && shouldExpand);
    });
  });
});

const revealTargets = document.querySelectorAll(
  "[data-reveal], .service-item, .project-card",
);
revealTargets.forEach((target) => target.classList.add("reveal"));

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 },
  );

  revealTargets.forEach((target) => {
    revealObserver.observe(target);
  });
} else {
  revealTargets.forEach((target) => {
    target.classList.add("is-visible");
  });
}

const year = document.querySelector("#current-year");
if (year) {
  year.textContent = String(new Date().getFullYear());
}

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const buildGmailComposeUrl = (subject, body) => {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: "relyqon@gmail.com",
    su: subject,
    body,
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
};

if (contactForm instanceof HTMLFormElement && formStatus instanceof HTMLElement) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const submitLabel = submitButton?.querySelector(".submit-label");
  const updateTextFieldValidity = () => {
    const nameField = contactForm.elements.namedItem("name");
    const subjectField = contactForm.elements.namedItem("subject");
    const messageField = contactForm.elements.namedItem("message");

    if (
      nameField instanceof HTMLInputElement &&
      subjectField instanceof HTMLInputElement &&
      messageField instanceof HTMLTextAreaElement
    ) {
      nameField.setCustomValidity(nameField.value.trim() ? "" : "Please enter your name.");
      subjectField.setCustomValidity(subjectField.value.trim() ? "" : "Please enter a subject.");
      messageField.setCustomValidity(
        messageField.value.trim().length >= 10
          ? ""
          : "Please enter at least 10 non-space characters.",
      );
    }
  };

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const nameField = contactForm.elements.namedItem("name");
    const emailField = contactForm.elements.namedItem("email");
    const subjectField = contactForm.elements.namedItem("subject");
    const messageField = contactForm.elements.namedItem("message");

    if (
      nameField instanceof HTMLInputElement &&
      emailField instanceof HTMLInputElement &&
      subjectField instanceof HTMLInputElement &&
      messageField instanceof HTMLTextAreaElement
    ) {
      nameField.value = name;
      emailField.value = email;
      subjectField.value = subject;
      messageField.value = message;
    }

    updateTextFieldValidity();
    if (!contactForm.reportValidity()) {
      formStatus.dataset.state = "error";
      formStatus.textContent = "Please check the highlighted fields and correct them.";
      return;
    }

    contactForm.setAttribute("aria-busy", "true");
    if (submitButton instanceof HTMLButtonElement) {
      submitButton.disabled = true;
    }
    if (submitLabel) {
      submitLabel.textContent = "Preparing…";
    }
    formStatus.dataset.state = "loading";
    formStatus.textContent = "Preparing your email…";

    window.setTimeout(() => {
      const emailBody = `Name: ${name}\nEmail: ${email}\n\n${message}`;

      try {
        const mailto = `mailto:relyqon@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
        const draftLink = document.createElement("a");
        draftLink.href = mailto;
        draftLink.target = "_blank";
        draftLink.rel = "noopener noreferrer";
        draftLink.className = "form-status-link";
        draftLink.textContent = "Open your email app";
        const gmailLink = document.createElement("a");
        gmailLink.href = buildGmailComposeUrl(subject, emailBody);
        gmailLink.target = "_blank";
        gmailLink.rel = "noopener noreferrer";
        gmailLink.className = "form-status-link";
        gmailLink.textContent = "Open Gmail";
        const readyMessage = document.createElement("span");
        readyMessage.textContent = "Your message is ready to review and send.";
        formStatus.replaceChildren(readyMessage, draftLink, gmailLink);
        formStatus.dataset.state = "ready";
      } catch (error) {
        if (!(error instanceof URIError)) {
          throw error;
        }
        formStatus.dataset.state = "error";
        formStatus.replaceChildren(
          document.createTextNode("We couldn't prepare your message. Email RELYQON directly at "),
        );
        const fallbackLink = document.createElement("a");
        fallbackLink.href = "mailto:relyqon@gmail.com";
        fallbackLink.textContent = "relyqon@gmail.com";
        const gmailLink = document.createElement("a");
        gmailLink.href = buildGmailComposeUrl(subject, emailBody);
        gmailLink.target = "_blank";
        gmailLink.rel = "noopener noreferrer";
        gmailLink.textContent = "Open Gmail";
        formStatus.append(
          fallbackLink,
          document.createTextNode(" or "),
          gmailLink,
          document.createTextNode("."),
        );
      } finally {
        contactForm.setAttribute("aria-busy", "false");
        if (submitButton instanceof HTMLButtonElement) {
          submitButton.disabled = false;
        }
        if (submitLabel) {
          submitLabel.textContent = "Prepare email";
        }
      }
    }, 280);
  });

  contactForm.addEventListener("input", () => {
    updateTextFieldValidity();
    if (formStatus.dataset.state === "error") {
      formStatus.removeAttribute("data-state");
      formStatus.textContent = "";
    }
  });
}

document.documentElement.classList.add("motion-ready");
