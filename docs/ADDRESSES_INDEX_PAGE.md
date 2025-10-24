# Addresses Index Page

## Overview
The addresses index page displays all property addresses in a table format with full authorization protection, matching the design and functionality of the rental applications list.

## Access

### URL
`http://localhost:3000/addresses`

### Authorization Required
- Uses the same entry code system as applications list
- Session-based authentication via `ENTRY_CODE` environment variable
- Redirects unauthorized users to entry code prompt

## Features

### 1. Address Table Display

All addresses are shown in a responsive Material-UI table with the following columns:

| Column | Content | Notes |
|--------|---------|-------|
| ID | Address ID number | Displayed as #1, #2, etc. |
| Street Address | Full street address | Primary identifier |
| Unit | Unit/Apt number | Shows "-" if empty |
| City | City name | |
| State | State code | 2-letter code (MA, CA, etc.) |
| ZIP Code | ZIP code | US format |
| Country | Country name | Usually "USA" |
| Created | Creation timestamp | Formatted date/time |
| Actions | Action buttons | Use / Delete |

### 2. Authorization Flow

Same pattern as ApplicationsList:
1. Page loads → attempts to fetch addresses
2. If 401 response → shows entry code form
3. User enters code → calls `/rental_applications/access`
4. On success → fetches and displays addresses
5. On failure → shows error message

### 3. Action Buttons

**Per Address Row:**
- **Use for Application** (Outlined button with Send icon)
  - Links to rental application form: `/?address_id={id}`
  - Tooltip: "Create application for this address"
  
- **Delete** (Icon button with Delete icon)
  - Opens confirmation dialog
  - Validates address has no applications
  - Removes from list on success

### 4. Header Section

**Left Side:**
- Title: "Property Addresses"
- Count display: "Showing X address(es)"

**Right Side:**
- "View Applications" (text button) → `/rental_applications`
- "Add New Address" (contained button) → `/addresses/new`

### 5. Empty State

When no addresses exist:
- HomeWork icon (large)
- Title: "No Addresses Yet"
- Message: "Create your first property address to get started"
- Button: "Add New Address"

### 6. Delete Confirmation Dialog

Shows before deletion:
- Title: "Delete Address?"
- Confirmation message
- Address details in highlighted box:
  - Street address with unit
  - City, State ZIP
- Warning: "This action cannot be undone"
- Actions: Cancel / Delete

### 7. Loading States

- Initial load: Centered spinner
- Delete in progress: Spinner in delete button
- Authorization check: Spinner in verify button

## Backend Implementation

### Controller: `AddressesController`

**Index Action:**
```ruby
def index
  @addresses = Address.all.order(created_at: :desc)
  
  respond_to do |format|
    format.json do
      unless authorized?
        render json: { error: "Unauthorized", authorized: false }, status: :unauthorized
        return
      end
      
      render json: @addresses.as_json(only: [..., :created_at, :updated_at])
    end
    format.html # Renders React app
  end
end
```

**Destroy Action:**
```ruby
def destroy
  @address = Address.find(params[:id])
  
  # Check if address has associated rental applications
  if @address.rental_applications.any?
    count = @address.rental_applications.count
    message = "Cannot delete address. It has #{count} rental application(s) associated with it."
    # Return error
  elsif @address.destroy
    # Return success
  end
end
```

### View: `app/views/addresses/index.html.erb`

```erb
<% content_for :vite_entrypoint, 'addresses-list.tsx' %>
<div id="addresses-list-root"></div>
```

## Frontend Implementation

### Components

**File:** `app/frontend/components/AddressesList.tsx`

Main component with:
- Authorization state management
- Address data fetching
- Table rendering
- Delete functionality
- Dialog management

**File:** `app/frontend/AddressListApp.tsx`

Wrapper component:
- Material-UI theme provider
- Consistent styling with other pages
- CssBaseline for reset

**File:** `app/frontend/entrypoints/addresses-list.tsx`

Entrypoint that mounts the app to `#addresses-list-root`

### State Management

```typescript
const [addresses, setAddresses] = useState<Address[]>([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState<string | null>(null)
const [isAuthorized, setIsAuthorized] = useState(false)
const [entryCode, setEntryCode] = useState('')
const [authError, setAuthError] = useState<string | null>(null)
const [isAuthenticating, setIsAuthenticating] = useState(false)
const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
const [addressToDelete, setAddressToDelete] = useState<Address | null>(null)
const [isDeleting, setIsDeleting] = useState(false)
```

## API Endpoints

### GET /addresses.json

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
    "country": "USA",
    "created_at": "2025-10-24T03:48:11.000Z",
    "updated_at": "2025-10-24T03:48:11.000Z"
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

### DELETE /addresses/:id

**Authorization:** Session-based (inherited from Rails session)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Address deleted successfully"
}
```

**Error Response (422) - Has Applications:**
```json
{
  "success": false,
  "message": "Cannot delete address. It has 3 rental application(s) associated with it."
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Address not found"
}
```

## Navigation Integration

### From Other Pages → Addresses List

1. **Applications List** (`/rental_applications`)
   - "Manage Addresses" button → `/addresses`

2. **Address Form Success** (`/addresses/new`)
   - "View All Addresses" button → `/addresses`

### From Addresses List → Other Pages

1. **To Applications List**
   - "View Applications" button → `/rental_applications`

2. **To Address Form**
   - "Add New Address" button → `/addresses/new`

3. **To Rental Application Form**
   - "Use" button (per row) → `/?address_id={id}`

## Security Features

### Authorization
- Entry code validation
- Session-based persistence
- Server-side authorization checks
- Protects both HTML and JSON endpoints

### Delete Protection
- Prevents deletion of addresses with applications
- Clear error messages
- Confirmation dialog before deletion
- Server-side validation

## UI/UX Features

### Responsive Design
- Mobile-friendly table
- Adaptive button layouts
- Proper spacing and padding

### Visual Feedback
- Loading spinners during async operations
- Error messages for failures
- Success indication after deletions
- Hover effects on table rows

### Accessibility
- Proper ARIA labels on dialogs
- Semantic HTML structure
- Keyboard navigation support
- Clear visual hierarchy

## Testing

### Manual Testing Checklist

- [ ] Visit `/addresses` without authorization
- [ ] Entry code form displays correctly
- [ ] Invalid code shows error message
- [ ] Valid code grants access
- [ ] Addresses load and display in table
- [ ] All columns show correct data
- [ ] "Use for Application" links work
- [ ] Delete button opens confirmation
- [ ] Delete succeeds for unused addresses
- [ ] Delete fails for addresses with applications
- [ ] Error message shows application count
- [ ] Empty state displays when no addresses
- [ ] "Add New Address" navigates correctly
- [ ] "View Applications" navigates correctly
- [ ] Loading states work properly
- [ ] Authorization persists on refresh

### Test Data

Use existing addresses (IDs: 1, 2, 3):
```bash
bin/rails runner "Address.all.each { |a| puts '#{a.id}: #{a.street_address}' }"
```

Create test address:
```bash
bin/rails runner "Address.create!(street_address: '999 Test St', city: 'Boston', state: 'MA', zip_code: '02101', country: 'USA')"
```

### Testing Delete Protection

Create an application with an address:
1. Visit `/?address_id=1`
2. Fill out and submit rental application
3. Try to delete address #1
4. Should see error: "Cannot delete address. It has 1 rental application(s) associated with it."

## Common Use Cases

### 1. View All Property Addresses
1. Navigate to `/addresses`
2. Enter entry code
3. View list of all addresses

### 2. Create Application for Address
1. From addresses list
2. Click "Use" on desired address
3. Redirects to rental form with address pre-filled

### 3. Delete Unused Address
1. Identify address to delete
2. Click delete icon
3. Confirm deletion
4. Address removed from list

### 4. Add New Address
1. Click "Add New Address"
2. Fill out address form
3. Click "View All Addresses" after creation
4. See new address in list

## Troubleshooting

### Common Issues

**Issue:** "Access Required" page won't accept code
- **Solution:** Verify `ENTRY_CODE` environment variable is set correctly

**Issue:** Empty list but addresses exist
- **Solution:** Check browser console for errors
- **Verify:** Authorization was successful
- **Check:** API response in network tab

**Issue:** Delete fails unexpectedly
- **Solution:** Check if address has applications
- **Verify:** Server logs for error details

**Issue:** Table doesn't display properly
- **Solution:** Clear browser cache
- **Check:** Vite assets are compiled

### Debug Commands

Check addresses count:
```bash
bin/rails runner "puts 'Total addresses: ' + Address.count.to_s"
```

List all addresses:
```bash
bin/rails runner "Address.order(created_at: :desc).each { |a| puts '#{a.id}: #{a.street_address}, #{a.city}, #{a.state}' }"
```

Check if address has applications:
```bash
bin/rails runner "a = Address.find(1); puts 'Applications: ' + a.rental_applications.count.to_s"
```

## Files Created/Modified

### Backend
- ✅ `app/controllers/addresses_controller.rb` (updated - added destroy action)
- ✅ `app/views/addresses/index.html.erb` (updated - React mount point)
- ✅ `config/routes.rb` (updated - added :destroy)

### Frontend
- ✅ `app/frontend/components/AddressesList.tsx` (created - main component)
- ✅ `app/frontend/AddressListApp.tsx` (created - wrapper)
- ✅ `app/frontend/entrypoints/addresses-list.tsx` (created - entrypoint)
- ✅ `app/frontend/types/RentalApplication.ts` (updated - added timestamps)
- ✅ `app/frontend/components/ApplicationsList.tsx` (updated - link to /addresses)
- ✅ `app/frontend/components/AddressForm.tsx` (updated - added link)

### Documentation
- ✅ `docs/ADDRESSES_INDEX_PAGE.md` (this file)

## Performance

- No pagination (addresses expected to be manageable count)
- Efficient table rendering with React
- Minimal re-renders through proper state management
- Fast delete operations with immediate UI feedback

## Future Enhancements

Not implemented but could be added:
- Pagination for large address lists
- Search/filter by street, city, state, or ZIP
- Sort by any column
- Bulk operations (delete multiple)
- Edit address functionality
- Export to CSV
- Address statistics (show application count)
- Address history/audit log

## Conclusion

The addresses index page provides a comprehensive, secure interface for viewing and managing property addresses. It follows Rails and React best practices and maintains consistency with the existing application design.

**Access at:** `http://localhost:3000/addresses`

