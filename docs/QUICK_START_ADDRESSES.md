# Quick Start: Address Management

## Access the Address Form

Visit: `http://localhost:3000/addresses/new`

## Quick Steps

1. **Enter Entry Code**
   - Same code used for viewing applications
   - Stored in `ENTRY_CODE` environment variable

2. **Fill Out the Form**
   - Street Address (required)
   - Unit Number (optional)
   - City (required)
   - State (required - select from dropdown)
   - ZIP Code (required - format: 12345 or 12345-6789)
   - Country (defaults to "USA")

3. **Submit**
   - Click "Create Address"
   - View success message with address ID

4. **Next Actions**
   - Create another address
   - Use address for rental application
   - View all applications

## Using Created Addresses

After creating an address (e.g., ID: 5), use it in a rental application:

```
http://localhost:3000/?address_id=5
```

The address will automatically appear in the rental application form.

## Viewing All Addresses

From the Applications List page:
- Click "Manage Addresses" button in the header

## Testing with Sample Data

```
Street Address: 999 Test Avenue
Unit Number: Suite 5A
City: Boston
State: MA (select from dropdown)
ZIP Code: 02101
Country: USA
```

## Quick Commands

### Create address via Rails console:
```ruby
Address.create!(
  street_address: "123 Test St",
  city: "Boston",
  state: "MA",
  zip_code: "02101",
  country: "USA"
)
```

### View all addresses:
```bash
bin/rails runner "Address.all.each { |a| puts '#{a.id}: #{a.street_address}, #{a.city}, #{a.state}' }"
```

### Get address count:
```bash
bin/rails runner "puts 'Total addresses: ' + Address.count.to_s"
```

## Common ZIP Code Formats

Valid formats:
- ✅ `02101`
- ✅ `02101-1234`
- ❌ `2101` (too short)
- ❌ `021011` (too long without dash)
- ❌ `ABCDE` (not numeric)

