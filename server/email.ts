import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.ADMIN_EMAIL,
    pass: process.env.ADMIN_EMAIL_PASS
  }
});

export async function sendAdminAlert({ type, title, entityId }: { type: "listing" | "blog", title: string, entityId: number }) {
  if (!process.env.SUPER_ADMIN_EMAIL || !process.env.ADMIN_EMAIL || !process.env.ADMIN_EMAIL_PASS) {
    console.error("Email credentials missing, skipping alert email.");
    return;
  }

  const subject = type === "listing" ? "New Listing Pending Approval" : "Blog Update Requires Approval";
  const moderationLink = `https://${process.env.REPLIT_DEV_DOMAIN}/admin/moderation`;
  
  const mailOptions = {
    from: process.env.ADMIN_EMAIL,
    to: process.env.SUPER_ADMIN_EMAIL,
    subject: subject,
    text: `A sub-admin has submitted/updated a ${type}.\n\nTitle: ${title}\n\nReview it here: ${moderationLink}`,
    html: `
      <p>A sub-admin has submitted/updated a <strong>${type}</strong>.</p>
      <p><strong>Title:</strong> ${title}</p>
      <p><a href="${moderationLink}">Click here to review and approve</a></p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Alert email sent to ${process.env.SUPER_ADMIN_EMAIL} for ${type}: ${title}`);
  } catch (error) {
    console.error("Error sending admin alert email:", error);
  }
}
