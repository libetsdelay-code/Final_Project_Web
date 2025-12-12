/**
 * Email service - Currently logs to console, can be replaced with real email service
 */
const emailService = {
  async sendMail(options) {
    console.log('\n📧 EMAIL NOTIFICATION');
    console.log('==============================');
    Object.entries(options).forEach(([key, value]) => {
      console.log(`${key.toUpperCase()}:`, value);
    });
    console.log('==============================\n');
    return { messageId: `demo-${Date.now()}` };
  }
};

module.exports = emailService;

