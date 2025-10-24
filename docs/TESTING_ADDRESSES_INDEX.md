# Testing Addresses Index Page

## Quick Start

### 1. Start the Development Server
```bash
bin/dev
```

### 2. Visit the Addresses Page
```
http://localhost:3000/addresses
```

### 3. Enter the Entry Code
- Use the same code as the applications list
- Value from `ENTRY_CODE` environment variable

### 4. View Addresses
You should see 4 sample addresses:
- ID 1: 123 Main Street, Boston, MA
- ID 2: 456 Oak Avenue, Cambridge, MA
- ID 3: 789 Elm Drive, Somerville, MA
- ID 4: 410 E Greenway Drive, Tempe, AZ

## Testing Checklist

### ✅ Authorization
- [ ] Page requires entry code
- [ ] Invalid code shows error
- [ ] Valid code grants access
- [ ] Authorization persists on refresh

### ✅ Address Display
- [ ] All 4 addresses display in table
- [ ] All columns show correct data
- [ ] ID column shows #1, #2, etc.
- [ ] Unit column shows "-" when empty
- [ ] Created column shows formatted timestamp
- [ ] Table rows have hover effects

### ✅ Header Section
- [ ] Title shows "Property Addresses"
- [ ] Count shows "Showing 4 addresses"
- [ ] "View Applications" button visible
- [ ] "Add New Address" button visible

### ✅ Action Buttons
- [ ] Each row has "Use" button
- [ ] Each row has delete icon
- [ ] "Use" button has tooltip
- [ ] Delete icon has tooltip

### ✅ Use for Application
1. [ ] Click "Use" on any address
2. [ ] Redirects to `/?address_id={id}`
3. [ ] Address appears in rental form

### ✅ Delete Unused Address
1. [ ] Click delete icon on address without applications
2. [ ] Confirmation dialog opens
3. [ ] Dialog shows address details
4. [ ] Click "Delete"
5. [ ] Address removed from list

### ✅ Delete Protection
1. [ ] Create an application with address ID 1:
   - Visit `/?address_id=1`
   - Fill out and submit form
2. [ ] Try to delete address ID 1
3. [ ] Should see error: "Cannot delete address. It has 1 rental application(s) associated with it."
4. [ ] Address remains in list

### ✅ Navigation
- [ ] "Add New Address" → `/addresses/new`
- [ ] "View Applications" → `/rental_applications`
- [ ] From ApplicationsList: "Manage Addresses" → `/addresses`
- [ ] From AddressForm: "View All Addresses" → `/addresses`

### ✅ Loading States
- [ ] Initial load shows spinner
- [ ] Delete shows "Deleting..." in button
- [ ] Auth form shows spinner during verify

### ✅ Empty State (Optional)
To test empty state:
1. Delete all addresses (ensure none have applications)
2. Refresh page
3. Should see HomeWork icon
4. Should see "No Addresses Yet" message
5. Should see "Add New Address" button

## Testing Scenarios

### Scenario 1: View and Use Address
```
1. Visit /addresses
2. Enter entry code
3. Click "Use" on address #2
4. Redirected to /?address_id=2
5. See "456 Oak Avenue" in form
6. ✅ Success!
```

### Scenario 2: Delete Unused Address
```
1. Visit /addresses
2. Click delete on address #4 (assuming no apps)
3. Confirm deletion
4. Address #4 removed from list
5. ✅ Success!
```

### Scenario 3: Protected Delete
```
1. Create application with address #1
2. Try to delete address #1
3. See error message with count
4. Address #1 still in list
5. ✅ Success!
```

### Scenario 4: Add New Address Flow
```
1. From /addresses, click "Add New Address"
2. Fill out form
3. Click "Create Address"
4. Click "View All Addresses"
5. See new address in list
6. ✅ Success!
```

## Manual Testing Commands

### Check Address Count
```bash
bin/rails runner "puts Address.count"
```

### List All Addresses
```bash
bin/rails runner "Address.all.each { |a| puts '#{a.id}: #{a.street_address}' }"
```

### Create Test Address
```bash
bin/rails runner "Address.create!(street_address: '999 Test Street', city: 'Boston', state: 'MA', zip_code: '02101', country: 'USA')"
```

### Check Address Applications
```bash
bin/rails runner "Address.all.each { |a| puts '#{a.id}: #{a.rental_applications.count} applications' }"
```

### Delete Test Address
```bash
bin/rails runner "Address.find_by(street_address: '999 Test Street')&.destroy"
```

## Browser Testing

### Desktop Browsers
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari

### Mobile Browsers
- [ ] Mobile Chrome
- [ ] Mobile Safari
- [ ] Mobile Firefox

### Responsive Testing
- [ ] Desktop (1920x1080)
- [ ] Tablet (768px)
- [ ] Mobile (375px)

## Expected Results

### Authorization
- ✅ Unauthorized users see entry code form
- ✅ Valid code grants access
- ✅ Invalid code shows error

### Address List
- ✅ All addresses display correctly
- ✅ Table is readable and formatted
- ✅ Actions work as expected

### Delete Functionality
- ✅ Can delete unused addresses
- ✅ Cannot delete addresses with applications
- ✅ Clear error messages

### Navigation
- ✅ All links work correctly
- ✅ Flows are intuitive
- ✅ Back/forward buttons work

## Troubleshooting

### Problem: Can't access page
**Solution:** Check `ENTRY_CODE` environment variable

### Problem: No addresses showing
**Solution:** 
```bash
bin/rails runner "puts Address.count"
```
If 0, create sample addresses

### Problem: Can't delete any address
**Solution:** Check if addresses have applications:
```bash
bin/rails runner "Address.all.each { |a| puts '#{a.id}: #{a.rental_applications.count}' }"
```

### Problem: Table looks broken
**Solution:**
1. Clear browser cache
2. Check Vite is running (`bin/dev`)
3. Check browser console for errors

## Performance Testing

### Load Time
- [ ] Page loads in < 2 seconds
- [ ] Table renders immediately
- [ ] No layout shifts

### Interaction
- [ ] Buttons respond instantly
- [ ] Dialogs open/close smoothly
- [ ] No lag during operations

## Accessibility Testing

### Keyboard Navigation
- [ ] Can tab through all elements
- [ ] Can trigger buttons with Enter/Space
- [ ] Can close dialogs with Escape

### Screen Reader
- [ ] Table structure is clear
- [ ] Buttons have proper labels
- [ ] Dialogs announce correctly

## Security Testing

### Authorization
- [ ] Cannot access without entry code
- [ ] Session persists correctly
- [ ] Logout/clear session works

### API Protection
- [ ] Direct API calls require auth
- [ ] Proper error codes returned
- [ ] No sensitive data exposed

## Success Criteria

All of the following should be true:
- ✅ Authorization works correctly
- ✅ All addresses display properly
- ✅ Actions function as expected
- ✅ Delete protection works
- ✅ Navigation is seamless
- ✅ Error handling is clear
- ✅ Performance is acceptable
- ✅ No console errors

## Ready for Production

When all tests pass:
- ✅ Feature is complete
- ✅ No bugs found
- ✅ Documentation complete
- ✅ Code is clean
- ✅ Ready to deploy

---

**Happy Testing! 🎉**

