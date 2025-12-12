const emailService = require('../services/emailService');
const config = require('../config/app');

/**
 * Handle contact form submission
 */
async function submitContact(req, res) {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    await emailService.sendMail({
      from: email,
      to: config.supportEmail,
      subject: `[Contact] ${subject}`,
      html: `
        <h3>New contact message</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `
    });

    return res.json({ message: 'Message delivered' });
  } catch (error) {
    console.error('Contact form error:', error);
    return res.status(500).json({ message: 'Failed to send message' });
  }
}

module.exports = {
  submitContact
};

