# Heroku Deployment Guide

Complete guide to deploy the Rental Applications system to Heroku.

## Prerequisites

1. **Heroku Account**: Sign up at https://heroku.com
2. **Heroku CLI**: Install from https://devcenter.heroku.com/articles/heroku-cli
3. **Git**: Ensure your code is in a git repository

## Step 1: Install Heroku CLI

```bash
# macOS
brew install heroku/brew/heroku

# Or download from: https://devcenter.heroku.com/articles/heroku-cli
```

Verify installation:
```bash
heroku --version
```

## Step 2: Login to Heroku

```bash
heroku login
```

This will open your browser to authenticate.

## Step 3: Create Heroku App

```bash
# Navigate to your project directory
cd /Users/felix/Personal/rental-applications

# Create a new Heroku app (replace 'your-app-name' with your desired name)
heroku create your-app-name

# Or let Heroku generate a random name
heroku create
```

This creates the app and adds a git remote named `heroku`.

## Step 4: Add PostgreSQL Database

```bash
# Add Heroku Postgres (free tier)
heroku addons:create heroku-postgresql:essential-0

# Verify it was added
heroku config:get DATABASE_URL
```

The database URLs are automatically set by Heroku.

## Step 5: Configure Buildpacks

Your app needs both Ruby and Node.js buildpacks:

```bash
# Add Node.js buildpack first (for Vite)
heroku buildpacks:add heroku/nodejs

# Add Ruby buildpack second
heroku buildpacks:add heroku/ruby

# Verify buildpacks
heroku buildpacks
```

Order matters! Node.js must come before Ruby.

## Step 6: Set Environment Variables

```bash
# SendGrid API Key (get from SendGrid dashboard)
heroku config:set SENDGRID_API_KEY=your_sendgrid_api_key_here

# Application Host
heroku config:set APP_HOST=your-app-name.herokuapp.com

# Rails Master Key (from config/master.key)
heroku config:set RAILS_MASTER_KEY=$(cat config/master.key)

# Force SSL in production (optional but recommended)
heroku config:set RAILS_FORCE_SSL=true

# Verify all config vars
heroku config
```

## Step 7: Configure Package.json for Heroku

Ensure your `package.json` has the build script (it already does):

```json
{
  "scripts": {
    "build": "vite build"
  }
}
```

## Step 8: Create Procfile

Create a `Procfile` in the root directory:

```bash
echo "web: bundle exec puma -C config/puma.rb" > Procfile
```

Or create it manually with this content:
```
web: bundle exec puma -C config/puma.rb
release: bundle exec rails db:migrate
```

The `release` phase runs migrations automatically on deploy.

## Step 9: Configure Puma for Heroku

Update `config/puma.rb` if needed (check current configuration):

```ruby
# config/puma.rb
max_threads_count = ENV.fetch("RAILS_MAX_THREADS") { 5 }
min_threads_count = ENV.fetch("RAILS_MIN_THREADS") { max_threads_count }
threads min_threads_count, max_threads_count

port ENV.fetch("PORT") { 3000 }
environment ENV.fetch("RAILS_ENV") { "development" }

# Allow puma to be restarted by `bin/rails restart` command
plugin :tmp_restart

# Workers for production (use 2-4 for standard dyno)
workers ENV.fetch("WEB_CONCURRENCY") { 2 }
preload_app!
```

## Step 10: Commit Your Changes

```bash
# Initialize git if not already done
git init
git add .
git commit -m "Prepare for Heroku deployment"
```

## Step 11: Deploy to Heroku

```bash
# Push to Heroku
git push heroku main

# If your branch is named 'master'
git push heroku master
```

This will:
1. Install Ruby dependencies
2. Install Node.js dependencies
3. Build Vite assets
4. Run Rails asset precompilation
5. Run database migrations (from Procfile release phase)
6. Start the app

## Step 12: Run Database Migrations

If you didn't add the release phase to Procfile:

```bash
heroku run rails db:migrate
```

## Step 13: Seed Database (Optional)

For testing, you can seed the database:

```bash
heroku run rails db:seed
```

## Step 14: Open Your App

```bash
heroku open
```

Or visit: `https://your-app-name.herokuapp.com`

## Post-Deployment Tasks

### View Logs

```bash
# View real-time logs
heroku logs --tail

# View recent logs
heroku logs --tail -n 500
```

### Run Rails Console

```bash
heroku run rails console
```

### Check App Status

```bash
heroku ps
```

### Restart App

```bash
heroku restart
```

## Environment-Specific Configuration

### Update Production Environment

Your `config/environments/production.rb` is already configured for:
- PostgreSQL database
- SendGrid email
- Asset compilation
- SSL enforcement

### Database Configuration

Your `config/database.yml` already uses `DATABASE_URL` for production, which Heroku sets automatically.

## SendGrid Setup on Heroku

1. **Create SendGrid Account** (if you haven't)
2. **Get API Key** from SendGrid dashboard
3. **Set it on Heroku**:
   ```bash
   heroku config:set SENDGRID_API_KEY=your_key_here
   ```
4. **Verify sender email/domain** in SendGrid

See `docs/SENDGRID_SETUP.md` for detailed SendGrid configuration.

## Troubleshooting

### Assets Not Loading

If CSS/JS assets don't load:

```bash
# Check asset compilation logs
heroku logs --tail | grep "asset"

# Verify assets are precompiled
heroku run ls -la public/vite
```

### Database Connection Issues

```bash
# Check DATABASE_URL is set
heroku config:get DATABASE_URL

# Verify database is accessible
heroku pg:info
```

### Application Errors

```bash
# View error logs
heroku logs --tail

# Check Rails logs specifically
heroku logs --tail --source app
```

### Build Failures

Common issues:
- Missing `package.json` scripts
- Wrong buildpack order
- Missing dependencies in Gemfile

Fix:
```bash
# Clear buildpack cache
heroku repo:purge_cache -a your-app-name

# Redeploy
git commit --allow-empty -m "Rebuild"
git push heroku main
```

## Custom Domain (Optional)

### Add Custom Domain

```bash
# Add your domain
heroku domains:add www.yourdomain.com

# Get DNS target
heroku domains

# Update your DNS records to point to Heroku
```

### Enable SSL

```bash
# Heroku provides free SSL with custom domains
heroku certs:auto:enable
```

## Scaling

### Scale Dynos

```bash
# Check current dyno usage
heroku ps

# Scale web dynos
heroku ps:scale web=1

# For more traffic, scale up (requires paid plan)
heroku ps:scale web=2
```

### Upgrade Database

```bash
# View current plan
heroku pg:info

# Upgrade (requires payment)
heroku addons:upgrade heroku-postgresql:standard-0
```

## Monitoring

### Heroku Dashboard

Visit: https://dashboard.heroku.com/apps/your-app-name

Monitor:
- Dyno hours
- Database size
- Response times
- Error rates

### Application Performance Monitoring

Consider adding:
- New Relic (free tier available)
- Scout APM
- Skylight

## Continuous Deployment

### GitHub Integration

1. Go to Heroku Dashboard
2. Select your app
3. Go to "Deploy" tab
4. Connect to GitHub repository
5. Enable "Automatic Deploys" from main branch

Now every push to main automatically deploys!

## Cost Breakdown

### Free Tier Limitations
- **Dyno Hours**: 550 free hours/month
- **PostgreSQL**: 10,000 rows max (Essential-0 plan: $5/month recommended)
- **SSL**: Free with custom domain

### Recommended Paid Setup (~$12/month)
- **Dyno**: Hobby ($7/month) - no sleep, custom domains
- **PostgreSQL**: Essential-0 ($5/month) - 10M rows
- **SendGrid**: Free tier (100 emails/day)

## Maintenance

### Regular Tasks

```bash
# Update dependencies
git pull
bundle update
npm update
git commit -am "Update dependencies"
git push heroku main

# Backup database
heroku pg:backups:capture
heroku pg:backups:download

# View backups
heroku pg:backups
```

## Testing URLs

After deployment, test these URLs:

1. **Homepage/Form**:
   - `https://your-app-name.herokuapp.com/`
   - `https://your-app-name.herokuapp.com/rental_applications/new/roommate`

2. **Applications List** (requires entry code: 123456):
   - `https://your-app-name.herokuapp.com/rental_applications`

3. **Health Check**:
   - `https://your-app-name.herokuapp.com/up`

## Quick Reference Commands

```bash
# Deploy
git push heroku main

# View logs
heroku logs --tail

# Run console
heroku run rails console

# Run migrations
heroku run rails db:migrate

# Restart app
heroku restart

# Check status
heroku ps

# Open app
heroku open

# Set config var
heroku config:set KEY=value

# View config
heroku config

# Database console
heroku pg:psql
```

## Common Issues & Solutions

### Issue: Vite assets not building
**Solution**: Ensure Node.js buildpack is first:
```bash
heroku buildpacks:clear
heroku buildpacks:add heroku/nodejs
heroku buildpacks:add heroku/ruby
```

### Issue: Database not migrating
**Solution**: Add release phase to Procfile or run manually:
```bash
heroku run rails db:migrate
```

### Issue: SendGrid emails not sending
**Solution**: Verify API key and sender verification:
```bash
heroku config:get SENDGRID_API_KEY
# Check SendGrid dashboard for verification status
```

### Issue: App crashes on startup
**Solution**: Check logs and ensure all environment variables are set:
```bash
heroku logs --tail
heroku config
```

## Resources

- **Heroku Dev Center**: https://devcenter.heroku.com/
- **Rails on Heroku**: https://devcenter.heroku.com/articles/getting-started-with-rails7
- **Heroku Postgres**: https://devcenter.heroku.com/articles/heroku-postgresql
- **Buildpacks**: https://devcenter.heroku.com/articles/buildpacks

## Support

For issues specific to this deployment:
1. Check logs: `heroku logs --tail`
2. Verify config: `heroku config`
3. Test locally: `RAILS_ENV=production rails server`
4. Check Heroku status: https://status.heroku.com/

---

**Last Updated**: October 17, 2025  
**Tested With**: Rails 8.0.3, Ruby 3.4.7, Node.js 18+

