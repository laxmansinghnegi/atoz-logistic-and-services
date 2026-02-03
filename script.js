document.addEventListener("DOMContentLoaded", () => {
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  const navToggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      nav.classList.toggle("open");
    });
  }

  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const captchaQuestionEl = document.getElementById("captchaQuestion");
  const captchaAnswerInput = document.getElementById("captchaAnswer");
  let captchaCorrectAnswer = null;

  function generateCaptcha() {
    if (!captchaQuestionEl || !captchaAnswerInput) return;
    const a = Math.floor(Math.random() * 6) + 2; // 2–7
    const b = Math.floor(Math.random() * 6) + 1; // 1–6
    captchaCorrectAnswer = a + b;
    captchaQuestionEl.textContent = `${a} + ${b} = ?`;
    captchaAnswerInput.value = "";
  }

  if (captchaQuestionEl && captchaAnswerInput) {
    generateCaptcha();
  }

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const formData = new FormData(contactForm);
      const name = (formData.get("name") || "").toString().trim();
      const email = (formData.get("email") || "").toString().trim();
      const phone = (formData.get("phone") || "").toString().trim();
      const message = (formData.get("message") || "").toString().trim();
      const captchaAnswerRaw = (formData.get("captchaAnswer") || "")
        .toString()
        .trim();

      if (!name || !email || !message) {
        formStatus.textContent =
          "Please fill in your name, email, and message so we can respond.";
        formStatus.className = "form-status error";
        return;
      }

      if (
        captchaCorrectAnswer === null ||
        !captchaAnswerRaw ||
        Number(captchaAnswerRaw) !== captchaCorrectAnswer
      ) {
        formStatus.textContent =
          "Please answer the anti-spam question correctly before submitting.";
        formStatus.className = "form-status error";
        generateCaptcha();
        return;
      }

      formStatus.textContent = "Sending your message...";
      formStatus.className = "form-status";

      fetch("http://localhost:3000/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, phone, message }),
      })
        .then((res) => {
          if (!res.ok) {
            throw new Error("Network response was not ok");
          }
          return res.json();
        })
        .then((data) => {
          if (data && data.success) {
            formStatus.textContent =
              "Thank you for contacting AtoZ Logistics and Services. Our team will respond shortly.";
            formStatus.className = "form-status success";
            contactForm.reset();
            generateCaptcha();
          } else {
            throw new Error("Unexpected response");
          }
        })
        .catch(() => {
          formStatus.textContent =
            "We could not send your message right now. Please try again in a few minutes or email us directly.";
          formStatus.className = "form-status error";
          generateCaptcha();
        });
    });
  }
});

