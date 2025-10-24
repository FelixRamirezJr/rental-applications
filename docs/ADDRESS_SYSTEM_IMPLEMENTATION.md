# Address System Implementation

## Overview
Successfully implemented a separate Address model system where rental applications are associated with addresses. Applications now require an address to be specified via URL parameter.

## What Was Implemented

### Backend Changes

#### 1. Database Models & Migrations
- **Created Address Model** (`app/models/address.rb`)
  - Fields: `street_address`, `unit_number` (optional), `city`, `state`, `zip_code`, `country` (default: "USA")
  - Validations: All required fields validated, ZIP code format validation
  - Association: `has_many :rental_applications`
  - Helper method: `full_address` for formatting complete address

- **Migration** (`db/migrate/20251024034811_create_addresses.rb`)
  - Created `addresses` table with NOT NULL constraints on required fields
  - Default country value set to "USA"

- **Updated RentalApplication Model**
  - Added `belongs_to :address` association
  - Added validation: `validates :address, presence: true`

- **Migration** (`db/migrate/20251024034837_add_address_id_to_rental_applications.rb`)
  - Added `address_id` foreign key to `rental_applications` table
  - Set `null: true` to allow existing records (can be changed later if needed)

#### 2. Controllers

- **AddressesController** (`app/controllers/addresses_controller.rb`)
  - `index`: List all addresses (JSON and HTML)
  - `show`: Get specific address details (JSON and HTML)
  - `create`: Create new addresses via API

- **RentalApplicationsController** (Updated)
  - `new` action: Accepts and validates `address_id` parameter
  - `create` action: Now accepts `address_id` in permitted params
  - `index` action: Includes address data in JSON response using nested serialization

#### 3. Routes
- Added `resources :addresses, only: [:index, :show, :create]`

### Frontend Changes

#### 1. TypeScript Types

- **Created Address Interface** (`app/frontend/types/RentalApplication.ts`)
  ```typescript
  export interface Address {
    id: number;
    street_address: string;
    unit_number?: string;
    city: string;
    state: string;
    zip_code: string;
    country: string;
  }
  ```

- **Updated RentalApplication Interface**
  - Added `address?: Address`
  - Added `address_id?: number`

- **Updated RentalApplicationFormData Interface**
  - Added `address_id?: number`

- **Updated Pagination Types** (`app/frontend/types/Pagination.ts`)
  - Changed to use `RentalApplication` type instead of inline definition
  - Now includes address data in application list responses

#### 2. Rental Application Form Component

- **Address Fetching** (`app/frontend/components/RentalApplicationForm.tsx`)
  - Reads `address_id` from URL query parameters on mount
  - Fetches address details from `/addresses/:id.json`
  - Displays loading state while fetching
  - Shows error if address_id is missing or invalid

- **Address Display**
  - Added prominent address card at top of form
  - Shows complete address with icon
  - Styled with primary color theme
  - Displays unit number if present

- **Form Submission**
  - Includes `address_id` in submission payload
  - Validates address presence before allowing submission

#### 3. Applications List Component

- **Table Updates** (`app/frontend/components/ApplicationsList.tsx`)
  - Added "Address" column after "Phone" column
  - Displays formatted full address for each application
  - Added `formatAddress()` helper function
  - Handles missing address gracefully (displays "N/A")
  - Fixed TypeScript type issues with optional `id` field

## Testing the Implementation

### Sample Addresses Created
Three sample addresses were created for testing:

1. **ID: 1** - 123 Main Street, Apt 4B, Boston, MA 02101
2. **ID: 2** - 456 Oak Avenue, Cambridge, MA 02138
3. **ID: 3** - 789 Elm Drive, Unit 2, Somerville, MA 02144

### How to Test

1. **View Sample Addresses**
   ```bash
   curl http://localhost:3000/addresses.json
   ```

2. **Submit a Rental Application with Address**
   - Visit: `http://localhost:3000/?address_id=1`
   - Or: `http://localhost:3000/rental_applications/new/house?address_id=2`
   - Fill out the form and submit

3. **View Applications List**
   - Go to: `http://localhost:3000/rental_applications`
   - Enter the entry code
   - You'll see the "Address" column showing the property address for each application

4. **Create New Addresses**
   ```bash
   curl -X POST http://localhost:3000/addresses.json \
     -H "Content-Type: application/json" \
     -d '{
       "address": {
         "street_address": "123 New Street",
         "unit_number": "Apt 5",
         "city": "Boston",
         "state": "MA",
         "zip_code": "02101"
       }
     }'
   ```

## Important Notes

### Address Requirement
- The rental application form now **requires** an `address_id` URL parameter
- If no `address_id` is provided, an error message will be displayed
- Invalid `address_id` values will also show an error

### Existing Applications
- Existing rental applications in the database do NOT have addresses
- They will display "N/A" in the applications list
- The `address_id` column allows NULL values to support legacy data
- New applications MUST have a valid address

### Future Enhancements
- Add address management UI (create/edit addresses through web interface)
- Add search/autocomplete for selecting addresses
- Add address validation using geocoding APIs
- Allow applications without addresses (optional mode)
- Add address statistics (e.g., how many applications per address)

## Files Modified

### Backend
- `app/models/address.rb` (new)
- `app/models/rental_application.rb` (updated)
- `app/controllers/addresses_controller.rb` (new)
- `app/controllers/rental_applications_controller.rb` (updated)
- `config/routes.rb` (updated)
- `db/migrate/20251024034811_create_addresses.rb` (new)
- `db/migrate/20251024034837_add_address_id_to_rental_applications.rb` (new)
- `db/schema.rb` (auto-updated)

### Frontend
- `app/frontend/types/RentalApplication.ts` (updated)
- `app/frontend/types/Pagination.ts` (updated)
- `app/frontend/components/RentalApplicationForm.tsx` (updated)
- `app/frontend/components/ApplicationsList.tsx` (updated)

## Database Schema

### addresses table
```sql
create_table "addresses" do |t|
  t.string "street_address", null: false
  t.string "unit_number"
  t.string "city", null: false
  t.string "state", null: false
  t.string "zip_code", null: false
  t.string "country", null: false, default: "USA"
  t.datetime "created_at", null: false
  t.datetime "updated_at", null: false
end
```

### rental_applications table (updated)
- Added: `address_id` (integer, foreign key to addresses)
- Added: index on `address_id`

## API Endpoints

### Addresses
- `GET /addresses.json` - List all addresses
- `GET /addresses/:id.json` - Get specific address
- `POST /addresses.json` - Create new address

### Rental Applications (Updated)
- `POST /rental_applications` - Now accepts `address_id` parameter
- `GET /rental_applications.json` - Now includes nested `address` object in response

