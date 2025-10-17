# Applications List Feature

## Overview

The Applications List feature provides a paginated table view of all submitted rental applications. It's built with React, TypeScript, and Material UI, following the same architecture patterns as the application form.

## Features

- 📋 Table view displaying all rental applications
- 📄 Pagination (20 items per page)
- 🔄 Sorted by submission date (newest first)
- ⚡ Fast loading with optimized queries
- 📱 Responsive design for mobile and desktop
- ➕ Quick access button to create new applications
- 🎨 Material UI components matching the form design

## Pages & Routes

### Application Form Page
- **URL**: `/` or `/rental_applications/new`
- **Purpose**: Submit new rental applications
- **Component**: `RentalApplicationForm`
- **Entrypoint**: `app/frontend/entrypoints/application.tsx`

### Applications List Page
- **URL**: `/rental_applications`
- **Purpose**: View all submitted applications
- **Component**: `ApplicationsList`
- **Entrypoint**: `app/frontend/entrypoints/applications-list.tsx`

## Technical Implementation

### Backend

#### Controller Action
```ruby
# app/controllers/rental_applications_controller.rb

def index
  if request.format.json?
    page = params[:page] || 1
    @pagy, @rental_applications = pagy(
      RentalApplication.order(created_at: :desc),
      items: 20,
      page: page
    )

    render json: {
      applications: @rental_applications.as_json(only: [:id, :name, :email, :move_in_date, :created_at]),
      pagination: { ... }
    }
  else
    # HTML request - renders the React list app
  end
end
```

#### Pagination
- Uses **Pagy gem** (v9.0+)
- Configured in `config/initializers/pagy.rb`
- Included in `ApplicationController` via `include Pagy::Backend`
- 20 items per page
- Overflow handling to prevent invalid page numbers

### Frontend

#### Component Structure
```
app/frontend/
├── AppList.tsx                      # Main app wrapper for list view
├── App.tsx                          # Main app wrapper for form view
├── components/
│   ├── ApplicationsList.tsx        # List table component
│   └── RentalApplicationForm.tsx   # Form component
├── entrypoints/
│   ├── applications-list.tsx       # List page entrypoint
│   └── application.tsx             # Form page entrypoint
└── types/
    ├── Pagination.ts               # Pagination types
    └── RentalApplication.ts        # Application types
```

#### ApplicationsList Component
- **State Management**: React hooks (useState, useEffect)
- **API Calls**: Fetch API with JSON
- **Pagination**: Material UI Pagination component
- **Table**: Material UI Table components
- **Loading States**: CircularProgress for async operations
- **Error Handling**: Alert component for errors
- **Empty State**: Friendly message when no applications exist

#### Key Features

1. **Automatic Data Fetching**
   ```typescript
   useEffect(() => {
     fetchApplications(currentPage)
   }, [currentPage])
   ```

2. **Pagination Controls**
   - First/Last page buttons
   - Previous/Next navigation
   - Page number display
   - Smooth scroll to top on page change

3. **Formatted Data Display**
   - Date formatting: "Oct 17, 2025"
   - DateTime formatting: "Oct 17, 2025, 02:30 PM"
   - Status chips (Success badge)

4. **Responsive Table**
   - Alternating row colors
   - Hover effects
   - Mobile-friendly layout

## API Endpoint

### GET /rental_applications.json

**Request:**
```bash
GET /rental_applications.json?page=2
```

**Response:**
```json
{
  "applications": [
    {
      "id": 25,
      "name": "John Doe",
      "email": "john.doe@example.com",
      "move_in_date": "2025-11-15",
      "created_at": "2025-10-17T18:30:00.000Z"
    },
    // ... 19 more items
  ],
  "pagination": {
    "page": 2,
    "items": 20,
    "count": 50,
    "pages": 3,
    "from": 21,
    "to": 40,
    "prev": 1,
    "next": 3
  }
}
```

## Testing the Feature

### 1. Generate Sample Data

```bash
bin/rails db:seed
```

This creates 50 sample rental applications with varying dates and names.

### 2. View the List

Navigate to: http://localhost:3000/rental_applications

You should see:
- Table with 20 applications
- Pagination controls at the bottom
- "New Application" button in the header
- Application count summary

### 3. Test Pagination

- Click page numbers to navigate
- Click "First" or "Last" to jump to edges
- Verify URL updates with `?page=N` parameter
- Check that data loads correctly for each page

### 4. Test Empty State

```bash
bin/rails console
RentalApplication.destroy_all
exit
```

Refresh the page - you should see a friendly empty state with a create button.

## Performance

### Backend Optimizations
- Database indexes on frequently queried columns
- Efficient pagination queries (no COUNT(*) on every request with Pagy)
- JSON-only responses (no view rendering overhead)
- Sorted in database, not in Ruby

### Frontend Optimizations
- Separate Vite entrypoints for code splitting
- Lazy loading of Material UI components
- Optimized re-renders with React hooks
- Smooth scroll behavior

### Bundle Sizes
```
applications-list.js: ~19 KB (gzipped: ~6 KB)
Button.js: ~337 KB (shared MUI components)
application.js: ~291 KB (form components)
```

## Customization

### Changing Items Per Page

In `app/controllers/rental_applications_controller.rb`:
```ruby
@pagy, @rental_applications = pagy(
  RentalApplication.order(created_at: :desc),
  items: 50  # Change from 20 to 50
)
```

### Changing Sort Order

```ruby
# Sort by name alphabetically
RentalApplication.order(name: :asc)

# Sort by move-in date
RentalApplication.order(move_in_date: :asc)
```

### Adding Filters

Add query parameters to the controller:
```ruby
applications = RentalApplication.all
applications = applications.where("name LIKE ?", "%#{params[:search]}%") if params[:search]
@pagy, @rental_applications = pagy(applications.order(created_at: :desc))
```

### Customizing Table Columns

Edit `app/frontend/components/ApplicationsList.tsx`:
```typescript
// Add a new column in TableHead:
<TableCell sx={{ color: 'white', fontWeight: 600 }}>Phone</TableCell>

// Add the data in TableBody:
<TableCell>{application.phone}</TableCell>
```

## Future Enhancements

Potential improvements for future iterations:

1. **Search & Filters**
   - Search by name or email
   - Filter by date range
   - Filter by status

2. **Sorting**
   - Click column headers to sort
   - Ascending/descending toggle
   - Multi-column sorting

3. **Actions**
   - View details modal
   - Edit applications
   - Delete applications
   - Export to CSV

4. **Status Management**
   - Pending/Approved/Rejected statuses
   - Status update workflow
   - Color-coded status badges

5. **Advanced Features**
   - Bulk actions (select multiple)
   - Advanced filtering
   - Custom views/saved filters
   - Email applicants directly

## Troubleshooting

### List page shows blank screen

1. Check browser console for JavaScript errors
2. Verify Vite server is running (`bin/dev`)
3. Check network tab for failed API calls
4. Ensure database has records (`RentalApplication.count` in console)

### Pagination not working

1. Check URL parameters are being passed
2. Verify Pagy gem is installed (`bundle list pagy`)
3. Check Rails logs for errors
4. Ensure `include Pagy::Backend` is in ApplicationController

### Data not loading

1. Check Rails logs for API errors
2. Verify route exists: `bin/rails routes | grep rental`
3. Test API directly: `curl http://localhost:3000/rental_applications.json`
4. Check database: `bin/rails console` → `RentalApplication.count`

## Files Changed/Added

### New Files
- `app/frontend/AppList.tsx`
- `app/frontend/components/ApplicationsList.tsx`
- `app/frontend/entrypoints/applications-list.tsx`
- `app/frontend/types/Pagination.ts`
- `app/views/rental_applications/index.html.erb`
- `config/initializers/pagy.rb`
- `docs/APPLICATIONS_LIST_FEATURE.md`

### Modified Files
- `app/controllers/rental_applications_controller.rb`
- `app/controllers/application_controller.rb`
- `app/views/rental_applications/new.html.erb` (renamed from index)
- `app/views/layouts/application.html.erb`
- `config/routes.rb`
- `db/seeds.rb`
- `Gemfile`
- `package.json`
- `README.md`

## Summary

The Applications List feature is fully integrated with the existing codebase, following the same patterns and technologies:

✅ Material UI components  
✅ TypeScript type safety  
✅ React with hooks  
✅ RESTful API design  
✅ Pagy pagination  
✅ Responsive design  
✅ Production-ready code  
✅ Comprehensive documentation  

For general application documentation, see [README.md](../README.md).

