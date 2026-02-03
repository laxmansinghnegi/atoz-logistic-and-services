const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.post("/contact", async (req, res) => {
  const { name, email, phone, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      error: "Missing required fields.",
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.mail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const targetEmail = process.env.TARGET_EMAIL || "pr3m.negi@mail.com";

    const mailOptions = {
      from: `"AtoZ Website" <${process.env.SMTP_USER}>`,
      to: targetEmail,
      subject: "New contact form submission - AtoZ Logistics and Services",
      text: [
        "You have received a new message from the AtoZ Logistics and Services website contact form.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone || "Not provided"}`,
        "",
        "Message:",
        message,
      ].join("\n"),
    };

    await transporter.sendMail(mailOptions);

    res.json({ success: true });
  } catch (err) {
    console.error("Error sending contact email:", err);
    res.status(500).json({
      success: false,
      error: "Failed to send email.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Contact form server listening on http://localhost:${PORT}`);
});

