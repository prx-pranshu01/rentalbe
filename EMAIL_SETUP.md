# Server Setup Instructions

## Email Configuration

To fix the "Missing credentials for PLAIN" error, you need to set up email credentials in the `process.env` file.

### Steps to configure Gmail SMTP:

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate an App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. **Update the `process.env` file**:
   ```
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-16-character-app-password
   ```

### Alternative: Use a different email service

You can also use other SMTP services like:
- **Outlook/Hotmail**: `smtp-mail.outlook.com`, port 587
- **Yahoo**: `smtp.mail.yahoo.com`, port 587
- **SendGrid**: `smtp.sendgrid.net`, port 587

Update the transporter configuration in `server.js` accordingly.

## Running the Server

```bash
npm start
```

The server will now show helpful error messages if email configuration is missing.
