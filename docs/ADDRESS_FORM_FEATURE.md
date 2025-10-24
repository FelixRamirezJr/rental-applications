# Address Form Feature

## Overview
A protected web form for creating new property addresses with authorization requirements. This feature allows authorized users to create addresses that can then be used for rental applications.

## Access

### URL
`http://localhost:3000/addresses/new`

### Authorization Required
- Uses the same entry code system as the applications list
- Session-based authentication via `ENTRY_CODE` environment variable
- Redirects unauthorized users to entry code prompt

## Features

### 1. Authorization Flow
- Entry code prompt on page load if not authorized
- Uses existing `/rental_applications/access` endpoint
- Persistent session after authentication
- "Back to Applications" link for easy navigation

### 2. Address Form Fields

| Field | Required | Validation | Notes |
|-------|----------|------------|-------|
| Street Address | Yes | Min 3 characters | e.g., "123 Main Street" |
| Unit Number | No | Max 20 characters | e.g., "Apt 4B", "Unit 2" |
| City | Yes | Min 2 characters | e.g., "Boston" |
| State | Yes | Valid US state code | Dropdown with all 50 states + DC |
| ZIP Code | Yes | Format: 12345 or 12345-6789 | US ZIP code format |
| Country | Yes | Default: "USA" | Can be changed if needed |

### 3. State Selection
- Searchable/filterable dropdown using Material-UI Autocomplete
- Displays full state name and code: "Massachusetts (MA)"
- All 50 US states plus District of Columbia included

### 4. Validation
- Client-side validation before submission
- Real-time error clearing as user types
- Inline error messages below each field
- Server-side validation through Rails model

### 5. Success Flow
After successful address creation:
1. Success message with created address details
2. Address ID displayed for reference
3. Three action options:
   - **Create Another Address** - Clear form and create more
   - **Use This Address for Application** - Direct link to rental form with address_id
   - **View All Applications** - Navigate to applications list

### 6. Error Handling
- Network error handling with user-friendly messages
- Server validation errors displayed in Snackbar alerts
- Form validation errors shown inline
- Loading states during API calls

## UI/UX Design

### Color Scheme
- Primary: Blue (#1976d2)
- Success: Green (#2e7d32)
- Error: Red (#d32f2f)
- Background: Light gray (#f5f5f5)

### Layout
- Centered card layout with max-width of 600px
- Clean, single-column form
- Material-UI components for consistency
- Responsive design for mobile/desktop

### Icons
- 🏢 HomeWork icon for page header
- 🔒 Lock icon for authorization prompt
- ✅ CheckCircle icon for success state
- 📍 LocationOn icon for address display

## Backend Implementation

### Controller: `AddressesController`

**New Methods:**
- `authorized?` - Check if user has valid session code
- `new` - Render HTML page with React form

**Updated Methods:**
- `index` - Now requires authorization for JSON requests
- `create` - Handles both JSON and HTML responses

### Views
- `app/views/addresses/new.html.erb` - Mounts React component
- Uses Vite entrypoint: `address-form.tsx`

### Routes
```ruby
resources :addresses, only: [:index, :show, :create, :new]
```

**Available Routes:**
- `GET /addresses/new` - Address form page
- `POST /addresses` - Create new address
- `GET /addresses` - List all addresses (requires auth)
- `GET /addresses/:id` - Show specific address

## Frontend Implementation

### Components
**File:** `app/frontend/components/AddressForm.tsx`

**Key Features:**
- Authorization state management
- Form state management
- Validation logic
- Success/error handling
- Three view states: unauthorized, form, success

### Entrypoint
**File:** `app/frontend/entrypoints/address-form.tsx`
- Mounts AddressForm component
- Includes Material-UI theme provider
- Consistent styling with existing app

### TypeScript Types
**File:** `app/frontend/types/RentalApplication.ts`

**New Interfaces:**
```typescript
export interface AddressFormData {
  street_address: string;
  unit_number: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
}

export interface AddressApiResponse {
  success: boolean;
  message?: string;
  data?: Address;
  errors?: string[];
}
```

## Integration with Existing Features

### Applications List
- Added "Manage Addresses" button in header
- Button uses outline style to differentiate from primary action
- Located next to "New Application" button

### Rental Application Form
- Success page provides direct link to use created address
- Link format: `/?address_id={created_address_id}`
- Automatically populates address in application form

## Usage Examples

### Creating a New Address

1. Navigate to `/addresses/new`
2. Enter the entry code (same as applications list)
3. Fill out the form:
   ```
   Street Address: 456 Oak Avenue
   Unit Number: Apt 2B
   City: Cambridge
   State: Massachusetts (MA)
   ZIP Code: 02138
   Country: USA
   ```
4. Click "Create Address"
5. View success message with address ID
6. Choose next action:
   - Create another address
   - Use for rental application
   - View all applications

### Using Created Address

After creating an address with ID 5:
- Click "Use This Address for Application"
- Redirects to: `/?address_id=5`
- Address automatically displayed in rental form
- Submit application with associated address

## Testing

### Manual Testing Checklist

- [ ] Authorization required on page load
- [ ] Invalid entry code shows error
- [ ] Valid entry code grants access
- [ ] All form fields display correctly
- [ ] State dropdown is searchable
- [ ] Street address validation (required, min 3 chars)
- [ ] City validation (required, min 2 chars)
- [ ] State validation (required)
- [ ] ZIP code validation (format 12345 or 12345-6789)
- [ ] Unit number optional field works
- [ ] Form submission creates address
- [ ] Success page displays created address
- [ ] "Create Another" clears form
- [ ] "Use This Address" links correctly
- [ ] "View All Applications" navigates correctly
- [ ] "Manage Addresses" button works in applications list
- [ ] API errors display properly
- [ ] Network errors handled gracefully

### Test Entry Code
Use the `ENTRY_CODE` environment variable value (same as applications list)

### Sample Test Data

```json
{
  "street_address": "789 Test Street",
  "unit_number": "Suite 100",
  "city": "Boston",
  "state": "MA",
  "zip_code": "02101",
  "country": "USA"
}
```

## Security Considerations

### Authorization
- Session-based authentication
- Entry code stored in environment variable
- No client-side code bypass
- Server validates all requests

### CSRF Protection
- Rails CSRF protection enabled
- JSON requests skip token (for API compatibility)
- Form submissions protected by default

### Input Validation
- Client-side validation for UX
- Server-side validation for security
- Rails model validations enforce data integrity
- ZIP code format validation prevents invalid data

## Future Enhancements

### Potential Improvements
1. **Address List View** - Display all addresses in a table
2. **Edit Address** - Allow updating existing addresses
3. **Delete Address** - Remove addresses (with safety checks)
4. **Address Search** - Search/filter addresses
5. **Geocoding** - Validate addresses with Google Maps API
6. **Address Autocomplete** - Google Places API integration
7. **Duplicate Detection** - Warn if similar address exists
8. **Address Statistics** - Show application count per address
9. **Bulk Import** - CSV upload for multiple addresses
10. **Address Categories** - Tag addresses (apartment, house, etc.)

## Troubleshooting

### Common Issues

**Issue:** "Access Required" page won't accept code
- **Solution:** Verify `ENTRY_CODE` environment variable is set
- **Check:** Compare with applications list entry code

**Issue:** Form submission fails
- **Solution:** Check browser console for errors
- **Verify:** All required fields are filled
- **Check:** ZIP code format is correct

**Issue:** State dropdown not working
- **Solution:** Clear browser cache
- **Check:** JavaScript console for React errors

**Issue:** Success page doesn't show
- **Solution:** Check API response in network tab
- **Verify:** Address was actually created in database

### Debug Commands

Check if addresses are being created:
```bash
bin/rails runner "puts Address.count"
```

View recent addresses:
```bash
bin/rails runner "Address.order(created_at: :desc).limit(5).each { |a| puts a.inspect }"
```

Test authorization:
```bash
# In Rails console
session = { access_code: ENV['ENTRY_CODE'] }
session[:access_code] == ENV['ENTRY_CODE']  # Should be true
```

## Files Modified/Created

### Backend
- ✅ `app/controllers/addresses_controller.rb` (updated)
- ✅ `app/views/addresses/new.html.erb` (created)
- ✅ `config/routes.rb` (updated)

### Frontend
- ✅ `app/frontend/components/AddressForm.tsx` (created)
- ✅ `app/frontend/entrypoints/address-form.tsx` (created)
- ✅ `app/frontend/types/RentalApplication.ts` (updated)
- ✅ `app/frontend/components/ApplicationsList.tsx` (updated)

### Documentation
- ✅ `docs/ADDRESS_FORM_FEATURE.md` (this file)

## API Endpoints

### POST /addresses
**Authorization:** Not required (uses session from access endpoint)

**Request:**
```json
{
  "address": {
    "street_address": "123 Main St",
    "unit_number": "Apt 4B",
    "city": "Boston",
    "state": "MA",
    "zip_code": "02101",
    "country": "USA"
  }
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Address created successfully",
  "data": {
    "id": 5,
    "street_address": "123 Main St",
    "unit_number": "Apt 4B",
    "city": "Boston",
    "state": "MA",
    "zip_code": "02101",
    "country": "USA"
  }
}
```

**Error Response (422):**
```json
{
  "success": false,
  "errors": [
    "Street address is required",
    "Zip code must be a valid ZIP code"
  ]
}
```

### GET /addresses (JSON)
**Authorization:** Required (session-based)

**Success Response (200):**
```json
[
  {
    "id": 1,
    "street_address": "123 Main Street",
    "unit_number": "Apt 4B",
    "city": "Boston",
    "state": "MA",
    "zip_code": "02101",
    "country": "USA"
  }
]
```

**Unauthorized Response (401):**
```json
{
  "error": "Unauthorized",
  "authorized": false
}
```

## Conclusion

The address form feature provides a secure, user-friendly interface for managing property addresses that integrate seamlessly with the rental application system. The implementation follows Rails best practices and maintains consistency with the existing application design.

