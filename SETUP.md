# Quick Setup Guide

Follow these steps to get the Rental Applications app running locally.

## Prerequisites

Ensure you have the following installed:
- Ruby 3.3+ (`ruby --version`)
- Node.js 18+ (`node --version`)
- SQLite 3 (`sqlite3 --version`)

## Setup Steps

### 1. Install Dependencies

```bash
# Install Ruby gems
bundle install

# Install JavaScript packages
npm install
```

### 2. Setup Database

```bash
# Create database and run migrations
bin/rails db:create db:migrate
```

### 3. Start Development Server

```bash
# Start both Rails and Vite dev servers
bin/dev
```

This command will start:
- Rails server at http://localhost:3000
- Vite dev server at http://localhost:3036

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

You should see the rental application form!

## Testing the Application

### Submit a Test Application

1. Fill in the form with:
   - Name: John Doe
   - Email: john@example.com
   - Move-in Date: Any future date

2. Click "Submit Application"

3. A success message should appear

4. An email preview will open in your browser (via letter_opener) showing the notification email that would be sent to `frj.investments@gmail.com`

## Common Issues

### Port Already in Use

If port 3000 is already in use:
```bash
PORT=3001 bin/dev
```

### Vite Build Issues

If you encounter Vite-related errors:
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install

# Rebuild Vite
npm run build
```

### Database Issues

If you have database errors:
```bash
# Reset the database
bin/rails db:reset
```

## Production Setup

For production deployment instructions, see the main [README.md](README.md) file.

## Development Tools

### View All Routes
```bash
bin/rails routes
```

### Open Rails Console
```bash
bin/rails console
```

### Run Tests
```bash
bin/rails test
```

### Type Check TypeScript
```bash
npm run typecheck
```

### View Logs
```bash
tail -f log/development.log
```

## Email Testing

In development, emails don't actually send. Instead, they open in your browser via the letter_opener gem.

To manually preview the email template:
```bash
bin/rails runner 'RentalApplicationMailer.new_application(RentalApplication.last).deliver_now'
```

## Next Steps

- Review the [README.md](README.md) for full documentation
- Configure SendGrid for production email delivery
- Set up PostgreSQL for production database
- Deploy to your hosting platform

## Support

If you encounter any issues, please check:
1. All prerequisites are installed
2. Dependencies are up to date (`bundle install` and `npm install`)
3. Database migrations have run (`bin/rails db:migrate`)

For additional help, open an issue in the repository.

