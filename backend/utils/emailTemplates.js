const goldAccent = '#D4AF37';
const darkBg = '#0B0B0B';
const textLight = '#F4F4F4';

const wrapTemplate = (content, previewText) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Prime Estate</title>
  <style>
    body {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      background-color: #f7f7f7;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      max-width: 600px;
      margin: 20px auto;
      background-color: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 4px 10px rgba(0,0,0,0.05);
    }
    .header {
      background-color: ${darkBg};
      padding: 30px;
      text-align: center;
      border-bottom: 3px solid ${goldAccent};
    }
    .header h1 {
      color: #ffffff;
      margin: 0;
      font-size: 24px;
      letter-spacing: 2px;
      font-weight: 300;
      text-transform: uppercase;
    }
    .header h1 span {
      color: ${goldAccent};
      font-weight: 700;
    }
    .content {
      padding: 40px 30px;
      color: #333333;
      line-height: 1.6;
    }
    .content h2 {
      font-size: 20px;
      color: #111111;
      margin-top: 0;
      border-bottom: 1px solid #eeeeee;
      padding-bottom: 10px;
    }
    .btn {
      display: inline-block;
      background-color: ${darkBg};
      color: #ffffff !important;
      text-decoration: none;
      padding: 12px 25px;
      font-size: 14px;
      border-radius: 4px;
      border: 1px solid ${goldAccent};
      margin: 20px 0;
      letter-spacing: 1px;
      text-transform: uppercase;
      font-weight: bold;
    }
    .details-table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    .details-table td {
      padding: 10px;
      border-bottom: 1px solid #eeeeee;
    }
    .details-table td.label {
      font-weight: bold;
      color: #666666;
      width: 30%;
    }
    .footer {
      background-color: #f9f9f9;
      padding: 20px 30px;
      text-align: center;
      font-size: 12px;
      color: #777777;
      border-top: 1px solid #eeeeee;
    }
  </style>
</head>
<body>
  <div style="display:none;font-size:1px;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${previewText}
  </div>
  <div class="wrapper">
    <div class="header">
      <h1>Prime <span>Estate</span></h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      &copy; 2026 Prime Estate Luxury Properties. All Rights Reserved.<br>
      120 Luxury Blvd, Beverly Hills, CA 90210
    </div>
  </div>
</body>
</html>
`;

export const getRegistrationTemplate = (name) => {
  const content = `
    <h2>Welcome to Prime Estate, ${name}</h2>
    <p>We are delighted to welcome you to our exclusive real estate platform. Your registration has been successfully completed.</p>
    <p>You can now browse premier properties, schedule private viewings, set up notifications for listings, and communicate directly with property owners.</p>
    <p style="text-align: center;">
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" class="btn">Explore Properties</a>
    </p>
    <p>If you have any questions or require custom support, our private concierge is available for you.</p>
  `;
  return wrapTemplate(content, 'Welcome to Prime Estate - Luxury Properties await');
};

export const getLoginAlertTemplate = (name, ip, time) => {
  const content = `
    <h2>Security Alert: New Sign-In detected</h2>
    <p>Hello ${name},</p>
    <p>We detected a new login to your Prime Estate account.</p>
    <table class="details-table">
      <tr>
        <td class="label">Date & Time</td>
        <td>${time}</td>
      </tr>
      <tr>
        <td class="label">IP Address</td>
        <td>${ip}</td>
      </tr>
    </table>
    <p>If this was you, you can safely ignore this alert. If you do not recognize this activity, please reset your password immediately to protect your account.</p>
    <p style="text-align: center;">
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/forgot-password" class="btn">Reset Password</a>
    </p>
  `;
  return wrapTemplate(content, 'New sign-in detected on your Prime Estate account');
};

export const getPropertyEnquiryTemplate = (ownerName, clientDetails, propertyDetails) => {
  const content = `
    <h2>New Enquiry on: ${propertyDetails.title}</h2>
    <p>Hello ${ownerName},</p>
    <p>A client has submitted an enquiry for one of your luxury property listings.</p>
    
    <h3>Property Details</h3>
    <table class="details-table">
      <tr>
        <td class="label">Property Title</td>
        <td>${propertyDetails.title}</td>
      </tr>
      <tr>
        <td class="label">Price</td>
        <td>$${propertyDetails.price.toLocaleString()}</td>
      </tr>
      <tr>
        <td class="label">Location</td>
        <td>${propertyDetails.location}</td>
      </tr>
    </table>

    <h3>Client Contact Info</h3>
    <table class="details-table">
      <tr>
        <td class="label">Client Name</td>
        <td>${clientDetails.name}</td>
      </tr>
      <tr>
        <td class="label">Email Address</td>
        <td>${clientDetails.email}</td>
      </tr>
      <tr>
        <td class="label">Phone Number</td>
        <td>${clientDetails.phone}</td>
      </tr>
      <tr>
        <td class="label">Message</td>
        <td>${clientDetails.message}</td>
      </tr>
    </table>
    
    <p style="text-align: center;">
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard" class="btn">View Enquiry In Dashboard</a>
    </p>
  `;
  return wrapTemplate(content, `New property enquiry from ${clientDetails.name}`);
};

export const getScheduleVisitTemplate = (ownerName, clientName, scheduleDetails, propertyTitle) => {
  const content = `
    <h2>Viewing Schedule Request</h2>
    <p>Hello ${ownerName},</p>
    <p><strong>${clientName}</strong> has requested to schedule a private viewing for your property: <strong>${propertyTitle}</strong>.</p>
    <table class="details-table">
      <tr>
        <td class="label">Date</td>
        <td>${new Date(scheduleDetails.date).toDateString()}</td>
      </tr>
      <tr>
        <td class="label">Time Slot</td>
        <td>${scheduleDetails.timeSlot}</td>
      </tr>
    </table>
    <p>Please review and update the status of this scheduled visit in your Prime Estate owner dashboard.</p>
    <p style="text-align: center;">
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard" class="btn">Manage Visits</a>
    </p>
  `;
  return wrapTemplate(content, `Private viewing request for ${propertyTitle}`);
};

export const getContactFormTemplate = (details) => {
  const content = `
    <h2>Support Contact Request</h2>
    <p>A user has submitted a message via the general contact page:</p>
    <table class="details-table">
      <tr>
        <td class="label">Name</td>
        <td>${details.name}</td>
      </tr>
      <tr>
        <td class="label">Email</td>
        <td>${details.email}</td>
      </tr>
      <tr>
        <td class="label">Message</td>
        <td>${details.message}</td>
      </tr>
    </table>
  `;
  return wrapTemplate(content, `New support contact message from ${details.name}`);
};

export const getPasswordResetTemplate = (name, url) => {
  const content = `
    <h2>Password Reset Request</h2>
    <p>Hello ${name},</p>
    <p>You are receiving this email because a password reset request was made for your Prime Estate account.</p>
    <p>Please click the button below to set a new password. This link is valid for 10 minutes.</p>
    <p style="text-align: center;">
      <a href="${url}" class="btn">Reset Password</a>
    </p>
    <p>If you did not make this request, you can safely ignore this email; your password will remain secure.</p>
  `;
  return wrapTemplate(content, 'Reset password instructions for Prime Estate');
};
