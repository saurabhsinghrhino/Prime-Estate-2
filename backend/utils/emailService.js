import nodemailer from 'nodemailer';

export const sendEmail = async ({ to, subject, html }) => {
  const isMock = process.env.USE_MOCK_EMAIL === 'true' || 
                 !process.env.EMAIL_USER || 
                 process.env.EMAIL_USER === 'your_email@gmail.com';

  if (isMock) {
    console.log('\n==================================================');
    console.log('📬 MOCK EMAIL DISPATCHED');
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log('------------------ Content -----------------------');
    // Strip HTML tags for clean console display or print it
    console.log(html.replace(/<\/?[^>]+(>|$)/g, '').substring(0, 300) + '...\n[HTML content printed to console logs]');
    console.log('==================================================\n');
    return { success: true, message: 'Mock email printed to console successfully' };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Prime Estate <noreply@primeestate.com>',
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully: ${info.messageId}`);
    return { success: true, info };
  } catch (error) {
    console.error('Email dispatch error:', error);
    // Return success: false, but don't crash the server since emails shouldn't block user flows
    return { success: false, error: error.message };
  }
};
