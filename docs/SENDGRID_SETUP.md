# SendGrid Email Setup Guide

This guide walks you through setting up SendGrid for email notifications in production.

## Overview

The Rental Applications app sends email notifications to `frj.investments@gmail.com` whenever a new application is submitted. In production, these emails are sent via SendGrid.

## Development vs Production

### Development
- Uses the `letter_opener` gem
- Emails open automatically in your browser
- No external service required
- No API keys needed

### Production
- Uses SendGrid SMTP service
- Requires SendGrid account and API key
- Sends actual emails

## SendGrid Setup Steps

### 1. Create a SendGrid Account

1. Go to https://sendgrid.com
2. Click "Start for Free" or "Sign Up"
3. Complete the registration process
4. Verify your email address

### 2. Create an API Key

1. Log in to your SendGrid dashboard
2. Navigate to **Settings** → **API Keys**
3. Click **Create API Key**
4. Enter a name (e.g., "Rental Applications Production")
5. Select **Full Access** or at minimum **Mail Send** permissions
6. Click **Create & View**
7. **IMPORTANT**: Copy the API key immediately (it won't be shown again)
8. Store it securely

### 3. Verify Sender Identity

SendGrid requires you to verify your sending domain or email address:

#### Option A: Single Sender Verification (Easiest)

1. Go to **Settings** → **Sender Authentication**
2. Click **Verify a Single Sender**
3. Fill in the form with your details:
   - From Name: Rental Applications
   - From Email Address: noreply@yourdomain.com
   - Reply To: (your email)
   - Company details
4. Check your email and click the verification link
5. Update the mailer configuration to use your verified email

#### Option B: Domain Authentication (Recommended for production)

1. Go to **Settings** → **Sender Authentication**
2. Click **Authenticate Your Domain**
3. Follow the wizard to add DNS records to your domain
4. Wait for DNS propagation (can take up to 48 hours)
5. Verify the domain in SendGrid

### 4. Configure Your Application

#### Update the From Address

If you verified a custom email, update the mailer:

```ruby
# app/mailers/rental_application_mailer.rb
class RentalApplicationMailer < ApplicationMailer
  default from: "your-verified-email@yourdomain.com"
  # ... rest of the code
end
```

#### Set Environment Variables

Add your SendGrid API key to your production environment:

```bash
export SENDGRID_API_KEY="your_sendgrid_api_key_here"
```

For different hosting platforms:

**Heroku:**
```bash
heroku config:set SENDGRID_API_KEY=your_api_key_here
```

**Docker/Kamal:**
```bash
# Add to .env or secrets management
SENDGRID_API_KEY=your_api_key_here
```

**AWS/Other:**
Add the environment variable through your platform's console or CLI.

### 5. Test Email Delivery

After deploying to production:

1. Submit a test application through your production app
2. Check the SendGrid dashboard under **Activity** to see the email delivery status
3. Verify the email arrives at `frj.investments@gmail.com`

## Troubleshooting

### Emails Not Sending

1. **Check API Key**
   - Verify the API key is set correctly in production
   - Ensure it has "Mail Send" permissions

2. **Verify Sender Identity**
   - Make sure your from address is verified in SendGrid
   - Check both the dashboard and your email

3. **Check SendGrid Activity Feed**
   - Go to **Activity** in SendGrid dashboard
   - Look for your email and any error messages

4. **Review Application Logs**
   ```bash
   # Check Rails logs for errors
   tail -f log/production.log
   ```

### Common Errors

**"The from address does not match a verified Sender Identity"**
- Solution: Verify your sender email/domain in SendGrid
- Or update your mailer to use the verified email

**"Invalid API key"**
- Solution: Double-check your SENDGRID_API_KEY environment variable
- Create a new API key if needed

**"Recipient is on suppression list"**
- Solution: Check SendGrid's suppression lists (bounces, spam reports, etc.)
- Remove the recipient email if needed

## Monitoring

### Email Analytics

SendGrid provides detailed analytics:

1. Go to **Stats** in the dashboard
2. View:
   - Requests (total emails sent)
   - Delivered
   - Opens (if enabled)
   - Clicks (if enabled)
   - Bounces
   - Spam reports

### Setting Up Alerts

1. Go to **Alerts** in SendGrid dashboard
2. Create alerts for:
   - Delivery rate drops below 95%
   - High bounce rates
   - Spam reports

## Costs

SendGrid offers a free tier:
- **Free Plan**: 100 emails/day forever
- **Essentials**: Starts at $19.95/month for 50,000 emails
- See https://sendgrid.com/pricing for current pricing

For this application (notification emails only), the free tier should be sufficient for low to moderate volume.

## Best Practices

1. **Keep API Keys Secret**
   - Never commit API keys to version control
   - Use environment variables
   - Rotate keys periodically

2. **Monitor Deliverability**
   - Check SendGrid dashboard regularly
   - Set up alerts for issues

3. **Sender Reputation**
   - Use a consistent from address
   - Don't send spam
   - Handle bounces and unsubscribes properly

4. **Email Content**
   - Include both HTML and text versions (✓ already implemented)
   - Keep emails simple and clear
   - Include proper headers

## Alternative Email Services

If you prefer not to use SendGrid, you can configure other SMTP services:

- **Mailgun**: Update SMTP settings to use Mailgun's SMTP
- **Amazon SES**: Configure AWS SES SMTP credentials
- **Postmark**: Use Postmark's SMTP settings
- **Gmail SMTP**: Use Gmail (not recommended for production)

To switch services, update the SMTP settings in `config/environments/production.rb`.

## Support

- **SendGrid Docs**: https://docs.sendgrid.com
- **Support**: https://support.sendgrid.com
- **Status**: https://status.sendgrid.com

## Security Notes

⚠️ **Important Security Reminders:**

1. Store API keys in environment variables, never in code
2. Use different API keys for different environments
3. Restrict API key permissions to minimum required (Mail Send)
4. Rotate API keys regularly
5. Monitor API key usage for unusual activity

---

For general application documentation, see [README.md](../README.md).
For setup instructions, see [SETUP.md](../SETUP.md).

