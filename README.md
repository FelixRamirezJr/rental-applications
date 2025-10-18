# Rental Applications

A modern web application for managing rental property applications built with Ruby on Rails, React, TypeScript, and Material UI.

## Features

- 📝 Simple, user-friendly rental application form
- 📋 Applications list view with table display
- 📄 Pagination support (20 items per page)
- 📧 Automatic email notifications via Mailgun
- 🎨 Material UI design following best practices
- ⚡ Fast and responsive with React + Vite
- 🔒 Type-safe with TypeScript
- 📱 Mobile-responsive design

## Tech Stack

### Backend
- **Ruby on Rails 8** - Web application framework
- **SQLite** - Database (development/test)
- **PostgreSQL** - Database (production)
- **Pagy** - Pagination gem
- **Mailgun** - Email delivery service (production)
- **Letter Opener** - Email preview (development)

### Frontend
- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **Material UI (MUI)** - Component library
- **Day.js** - Date handling

## Prerequisites

- Ruby 3.3 or higher
- Node.js 18 or higher
- SQLite 3
- PostgreSQL (for production)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd rental-applications
```

2. Install Ruby dependencies:
```bash
bundle install
```

3. Install JavaScript dependencies:
```bash
npm install
```

4. Create and setup the database:
```bash
bin/rails db:create db:migrate
```

5. (Optional) Load sample data for testing:
```bash
bin/rails db:seed
```
This creates 50 sample rental applications to test the list view and pagination.

## Development

### Running the Application

Start the Rails server and Vite dev server:

```bash
bin/dev
```

This will start:
- Rails server on http://localhost:3000
- Vite dev server on http://localhost:3036

### Application Pages

The application has two main pages:

1. **Application Form** - http://localhost:3000
   - Submit new rental applications
   - Material UI form with validation
   - Real-time error feedback

2. **Applications List** - http://localhost:3000/rental_applications
   - View all submitted applications
   - Paginated table view (20 items per page)
   - Sortable by submission date
   - Quick access to create new applications

### Email Preview

In development, emails are opened in your browser automatically using Letter Opener. After submitting an application, the email preview will open in a new browser tab.

### Development Database

The app uses SQLite in development, with the database stored in:
- Development: `storage/development.sqlite3`
- Test: `storage/test.sqlite3`

## Production Setup

### Environment Variables

Set the following environment variables in production:

```bash
# Database
DATABASE_URL=postgresql://username:password@host:port/database
CACHE_DATABASE_URL=postgresql://username:password@host:port/cache_database
QUEUE_DATABASE_URL=postgresql://username:password@host:port/queue_database
CABLE_DATABASE_URL=postgresql://username:password@host:port/cable_database

# Mailgun
MAILGUN_SMTP_USERNAME=your_mailgun_smtp_username
MAILGUN_SMTP_PASSWORD=your_mailgun_smtp_password

# App Host (for email links)
APP_HOST=your-production-domain.com

# Rails
RAILS_MASTER_KEY=your_rails_master_key
```

### Mailgun Setup

1. Sign up for a Mailgun account at https://mailgun.com
2. Get your SMTP credentials from the Mailgun dashboard
3. Add the credentials to your production environment as `MAILGUN_SMTP_USERNAME` and `MAILGUN_SMTP_PASSWORD`
4. Verify your sender email/domain in Mailgun

### Database Setup

In production, run:

```bash
RAILS_ENV=production bin/rails db:create db:migrate
```

### Asset Compilation

Compile assets for production:

```bash
RAILS_ENV=production bin/rails assets:precompile
```

Or use Vite to build:

```bash
npm run build
```

## API Endpoints

### GET /rental_applications.json

Retrieve a paginated list of rental applications.

**Query Parameters:**
- `page` (optional): Page number (default: 1)

**Success Response (200):**
```json
{
  "applications": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "move_in_date": "2025-01-01",
      "created_at": "2025-10-17T18:21:50.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "items": 20,
    "count": 50,
    "pages": 3,
    "from": 1,
    "to": 20,
    "prev": null,
    "next": 2
  }
}
```

### POST /rental_applications

Submit a new rental application.

**Request Body:**
```json
{
  "rental_application": {
    "name": "John Doe",
    "email": "john@example.com",
    "move_in_date": "2025-01-01"
  }
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Application submitted successfully!",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "move_in_date": "2025-01-01",
    "created_at": "2025-10-17T18:21:50.000Z",
    "updated_at": "2025-10-17T18:21:50.000Z"
  }
}
```

**Error Response (422):**
```json
{
  "success": false,
  "errors": ["Email can't be blank", "Name can't be blank"]
}
```

## Project Structure

```
rental-applications/
├── app/
│   ├── controllers/
│   │   └── rental_applications_controller.rb
│   ├── frontend/                    # React/TypeScript frontend
│   │   ├── App.tsx                 # Main React app
│   │   ├── components/
│   │   │   └── RentalApplicationForm.tsx
│   │   ├── entrypoints/
│   │   │   └── application.tsx     # Vite entry point
│   │   └── types/
│   │       └── RentalApplication.ts
│   ├── mailers/
│   │   └── rental_application_mailer.rb
│   ├── models/
│   │   └── rental_application.rb
│   └── views/
│       ├── rental_application_mailer/
│       │   ├── new_application.html.erb
│       │   └── new_application.text.erb
│       └── rental_applications/
│           └── index.html.erb
├── config/
│   ├── database.yml                # Database configuration
│   ├── routes.rb                   # Application routes
│   └── vite.json                   # Vite configuration
├── db/
│   └── migrate/
│       └── *_create_rental_applications.rb
├── package.json                    # Node dependencies
├── Gemfile                         # Ruby dependencies
├── tsconfig.json                   # TypeScript configuration
└── vite.config.ts                  # Vite build configuration
```

## Testing

Run the test suite:

```bash
bin/rails test
bin/rails test:system
```

## Deployment

This application is configured to deploy with Kamal. See `config/deploy.yml` for deployment configuration.

For manual deployment:
1. Set up your production server with Ruby and PostgreSQL
2. Configure environment variables
3. Run database migrations
4. Compile assets
5. Start the Rails server with Puma

## Email Configuration

### Development
Emails are previewed in the browser using Letter Opener. No external service needed.

### Production
- Configure SendGrid API key in environment variables
- Emails are sent to: `frj.investments@gmail.com`
- From address: `noreply@rentalapplications.com`

## License

[Add your license here]

## Support

For issues or questions, please open an issue in the repository.
