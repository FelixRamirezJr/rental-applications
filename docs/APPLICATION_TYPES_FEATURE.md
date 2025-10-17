# Application Types Feature

## Overview

The rental application system now supports two types of applications:
- **House** - For full house rentals
- **Roommate** - For roommate/shared living situations

The application type is determined by the URL and displayed throughout the UI.

## URLs

### Creating Applications

**House Application (default):**
- `http://localhost:3000/` (root - defaults to house)
- `http://localhost:3000/rental_applications/new`
- `http://localhost:3000/rental_applications/new/house`

**Roommate Application:**
- `http://localhost:3000/rental_applications/new/roommate`

### Viewing Applications

**All Applications:**
- `http://localhost:3000/rental_applications` (shows both types with type badges)

## Implementation Details

### Database

**Migration:** `AddTypeToRentalApplications`
- Added `application_type` column (string, not null, default: 'house')
- Added index on `application_type` for performance

**Note:** We use `application_type` instead of `type` because `type` is a reserved column name in Rails for Single Table Inheritance (STI).

### Model

```ruby
class RentalApplication < ApplicationRecord
  VALID_TYPES = %w[roommate house].freeze

  validates :application_type, 
    presence: true, 
    inclusion: { in: VALID_TYPES, message: "must be either 'roommate' or 'house'" }
end
```

### Routes

```ruby
# Typed new route with constraint
get 'new/:application_type', 
  action: :new, 
  as: :new_typed, 
  constraints: { application_type: /roommate|house/ }

# Default new route (defaults to house)
get 'rental_applications/new', to: 'rental_applications#new'
```

### Controller

The `new` action validates and sets the application type:

```ruby
def new
  @application_type = params[:application_type] || 'house'
  
  unless RentalApplication::VALID_TYPES.include?(@application_type)
    @application_type = 'house'
  end
end
```

Strong parameters updated:
```ruby
def rental_application_params
  params.require(:rental_application).permit(:name, :email, :move_in_date, :application_type)
end
```

### Frontend (React + TypeScript)

**Type Definition:**
```typescript
export type ApplicationType = 'roommate' | 'house';
```

**Data Flow:**
1. Controller passes `@application_type` to view via data attribute
2. React App reads from `data-application-type` attribute
3. Form component receives type as prop
4. Type is included in form submission

**UI Indicators:**
- **Form Page:** 
  - Badge with icon (House 🏠 or People 👥)
  - Dynamic text: "house rental application" or "roommate rental application"
  
- **List Page:**
  - Type column with colored chips
  - House = Blue (primary)
  - Roommate = Pink (secondary)

## UI Components

### Form Badge
```tsx
<Chip
  icon={applicationType === 'house' ? <HomeIcon /> : <PeopleIcon />}
  label={applicationType === 'house' ? 'House' : 'Roommate'}
  color="primary"
/>
```

### List Table Chip
```tsx
<Chip
  icon={application.application_type === 'house' ? <HomeIcon /> : <PeopleIcon />}
  label={application.application_type === 'house' ? 'House' : 'Roommate'}
  color={application.application_type === 'house' ? 'primary' : 'secondary'}
  size="small"
/>
```

## Testing

### Seed Data
The seeds file now creates 50/50 split of house and roommate applications:
```bash
bin/rails db:seed
```

### Manual Testing

1. **Test House Application:**
   ```
   Visit: http://localhost:3000/
   or: http://localhost:3000/rental_applications/new/house
   - Verify "House" badge appears
   - Submit form
   - Check database: application_type should be 'house'
   ```

2. **Test Roommate Application:**
   ```
   Visit: http://localhost:3000/rental_applications/new/roommate
   - Verify "Roommate" badge appears
   - Submit form
   - Check database: application_type should be 'roommate'
   ```

3. **Test List View:**
   ```
   Visit: http://localhost:3000/rental_applications
   - Enter access code: 123456
   - Verify "Type" column shows correct badges
   - Verify color coding (blue for house, pink for roommate)
   ```

4. **Test Invalid Type:**
   ```
   Visit: http://localhost:3000/rental_applications/new/invalid
   - Should default to 'house' type
   ```

## API Changes

### GET /rental_applications.json

Response now includes `application_type`:
```json
{
  "applications": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "move_in_date": "2025-11-15",
      "application_type": "house",
      "created_at": "2025-10-17T19:00:00.000Z"
    }
  ]
}
```

### POST /rental_applications

Request body must include `application_type`:
```json
{
  "rental_application": {
    "name": "John Doe",
    "email": "john@example.com",
    "move_in_date": "2025-11-15",
    "application_type": "house"
  }
}
```

## Files Modified

### Backend
- `db/migrate/*_add_type_to_rental_applications.rb` (new)
- `app/models/rental_application.rb`
- `app/controllers/rental_applications_controller.rb`
- `app/views/rental_applications/new.html.erb`
- `config/routes.rb`
- `db/seeds.rb`

### Frontend
- `app/frontend/types/RentalApplication.ts`
- `app/frontend/types/Pagination.ts`
- `app/frontend/App.tsx`
- `app/frontend/components/RentalApplicationForm.tsx`
- `app/frontend/components/ApplicationsList.tsx`

## Email Notifications

The email templates automatically include the application type in the notification sent to `frj.investments@gmail.com`. Update email templates if you want to highlight the type:

```erb
<div class="info-row">
  <span class="label">Type:</span>
  <%= @rental_application.application_type.titleize %>
</div>
```

## Future Enhancements

Possible improvements:
1. **Filtering:** Filter list by application type
2. **Different Fields:** Show different form fields based on type
3. **Custom Validation:** Different validation rules per type
4. **Separate Email Templates:** Different email templates for house vs roommate
5. **Analytics:** Track which type is more popular

## Validation

The system validates that:
- `application_type` is present
- `application_type` is either 'roommate' or 'house'
- URL constraints prevent invalid types from reaching the controller
- Form always sends the correct type based on URL

## Migration Notes

For existing applications in the database:
- The migration sets a default value of 'house' for all existing records
- No data loss occurs
- All existing applications are treated as "house" type

To update existing records:
```ruby
# Rails console
RentalApplication.where(created_at: ...some_condition...).update_all(application_type: 'roommate')
```

## Summary

✅ Database column added (`application_type`)  
✅ Model validation for valid types  
✅ URL routing with type parameter  
✅ React components display type  
✅ API includes type in responses  
✅ Form submissions include type  
✅ List view displays type with icons  
✅ Seeds generate both types  
✅ TypeScript type safety  
✅ Material UI styled badges  

The application now fully supports multiple rental application types with proper validation, routing, and UI indicators!

