# Smile Enterprise Inventory System - User Guide

## Quick Start

### Login Credentials
- **Admin Account**: `admin@smile.co.zm` / `admin123`
- **URL**: `http://localhost:3000` (development) or your deployed URL

### First Time Setup
1. Open your web browser and navigate to the application URL
2. Login with the admin credentials above
3. Go to **Settings** to configure your store information
4. Add your first products via **Inventory → Add Product**
5. Test hardware connections (printer, scanner, cash drawer)

## Daily Operations

### Opening the Shop
1. Turn on computer and all hardware devices
2. Open browser and navigate to the POS application
3. Login with your assigned credentials
4. Check the **Dashboard** for:
   - Low stock alerts (red/yellow indicators)
   - Today's sales summary
   - System notifications
5. Count cash drawer manually and record opening balance
6. Test print a receipt to ensure printer is working

### Making a Sale

#### Using Barcode Scanner
1. Navigate to **Point of Sale** page
2. Scan product barcode - item automatically adds to cart
3. Adjust quantity if needed using +/- buttons
4. Repeat for all items in the sale

#### Manual Product Entry
1. Click the search box on POS page
2. Type product name or barcode
3. Select product from dropdown
4. Click to add to cart

#### Completing the Sale
1. Review cart items and total amount
2. Select payment method:
   - **Cash**: Enter amount tendered, system calculates change
   - **Card**: Select card payment
   - **Mobile Money**: Select mobile money option
3. Click **Complete Sale** button
4. Receipt prints automatically
5. Cash drawer opens automatically (for cash payments only)
6. Hand receipt and change (if applicable) to customer

### Adding New Products

1. Go to **Inventory** page
2. Click **Add Product** button
3. Fill in required information:
   - **Barcode**: Scan or enter manually (required)
   - **SKU**: Stock Keeping Unit code (required)
   - **Product Name**: Full product name (required)
   - **Description**: Optional product description
   - **Category**: Product category (e.g., Electronics, Food)
   - **Unit Price**: Selling price in ZMW (required)
   - **Cost Price**: Purchase cost in ZMW (required)
   - **Initial Quantity**: Starting stock level
   - **Min Stock Level**: Triggers low stock alert (default: 10)
   - **Max Stock Level**: Maximum recommended stock (default: 100)
   - **Unit of Measure**: pieces, kg, liters, meters, boxes
4. Click **Add Product**
5. Product appears in inventory list immediately

### Editing Products

1. Go to **Inventory** page
2. Click on any product row in the table
3. Edit modal opens with current product information
4. Make necessary changes
5. Click **Update Product**

### Checking Stock Levels

#### Dashboard View
- Low stock items show in the "Low Stock Alerts" card
- Click on any alert to view full stock alerts page

#### Stock Alerts Page
1. Navigate to **Inventory → Stock Alerts** (or click dashboard alert)
2. View products organized by urgency:
   - **CRITICAL** (red): Out of stock or <50% of minimum
   - **HIGH** (orange): 50-75% of minimum stock
   - **MEDIUM** (yellow): 75-100% of minimum stock
3. Click **Reorder** button to initiate restocking

#### Full Inventory View
1. Go to **Inventory** page
2. Use search box to find specific products
3. Stock levels shown in "Stock" column
4. Status badges indicate: **In Stock** (green) or **Low Stock** (yellow)

## Reports & Analytics

### Accessing Reports
1. Navigate to **Reports** page (or click "Reports" on Dashboard)
2. Select date range using date pickers
3. Choose report type from tabs

### Sales Report
- **Total Sales**: Gross revenue for period
- **Transactions**: Number of completed sales
- **VAT Collected**: 16% VAT amount (ZRA compliant)
- **Average Transaction**: Mean sale value
- **Payment Method Breakdown**: Sales by payment type
- **Export**: Click "Export CSV" to download data

### Inventory Report
- **Total Products**: Number of active products
- **Total Value**: Current inventory value at selling price
- **Low Stock Items**: Products below minimum level
- **Out of Stock**: Products with zero quantity
- **Category Breakdown**: Inventory organized by category

### Financial Summary
- **Gross Revenue**: Total sales including VAT
- **VAT (16%)**: Tax collected for ZRA
- **Net Revenue**: Sales excluding VAT
- **Cost of Goods Sold**: Total product costs
- **Gross Profit**: Revenue minus costs
- **Profit Margin**: Percentage profit
- **ZRA Compliance Info**: VAT breakdown for tax reporting

## User Management (Admin Only)

### Adding New Users
1. Navigate to **User Management** page
2. Click **Add User** button
3. Fill in user details:
   - Full Name
   - Email address
   - Password (minimum 6 characters)
   - Role: **Cashier** or **Admin**
4. Click **Create**

### Editing Users
1. Click the edit icon (pencil) next to user
2. Modify details as needed
3. Click **Update**

### Resetting Passwords
1. Click the key icon next to user
2. Enter new password (minimum 6 characters)
3. Confirm - user can login with new password immediately

### Deleting Users
1. Click the trash icon next to user
2. Confirm deletion
3. User account is deactivated (not permanently deleted)

### User Roles

#### Cashier
- Make sales at POS
- View inventory
- View sales history
- Cannot add/edit products
- Cannot access user management
- Cannot view financial reports

#### Admin
- All cashier permissions
- Add/edit/delete products
- Manage users
- View all reports
- Access system settings
- Reset passwords

## Hardware Setup (Zambia Specific)

### Required Hardware
- **Computer**: Windows/Mac/Linux with modern browser
- **Barcode Scanner**: USB barcode scanner (any standard model)
- **Receipt Printer**: 57mm thermal printer (USB connection)
- **Cash Drawer**: RJ12 connection to receipt printer
- **Internet**: For cloud sync (optional for offline mode)

### Connecting Barcode Scanner
1. Plug scanner into USB port
2. Scanner should work automatically (no drivers needed)
3. Test by scanning into a text field
4. If not working:
   - Try different USB port
   - Restart computer
   - Check scanner manual for configuration

### Setting Up Receipt Printer

#### Recommended Models for Zambia
- Xprinter XP-58
- HOIN HOP-E58
- Any ESC/POS compatible 57mm thermal printer

#### Installation Steps
1. Connect printer to computer via USB
2. Load 57mm thermal paper roll:
   - Open printer cover
   - Insert paper roll (thermal side facing up)
   - Pull paper through slot
   - Close cover
3. Turn on printer
4. Windows should auto-detect and install drivers
5. Test print from **Settings → Hardware Test**

#### Troubleshooting Printer
- **No power**: Check USB connection and power switch
- **Not printing**: Reload paper, check paper is thermal side up
- **Faint print**: Replace paper roll
- **Paper jam**: Open cover, remove jammed paper, reload

### Cash Drawer Setup
1. Connect RJ12 cable from cash drawer to printer
2. Cash drawer opens automatically when:
   - Cash payment is completed
   - Receipt is printed
3. Manual open: Test from Settings page
4. If not opening:
   - Check RJ12 connection is secure
   - Ensure printer supports cash drawer kick
   - Check drawer power connection

### Hardware Testing
1. Go to **Settings** page
2. Click **Hardware** tab
3. Click **Test Printer** - receipt should print
4. Click **Test Cash Drawer** - drawer should open
5. Scan barcode in test field to verify scanner

## Settings Configuration

### Store Information
1. Navigate to **Settings → General**
2. Configure:
   - **Store Name**: Your business name
   - **Store ID**: Unique identifier
   - **Address**: Physical location
   - **Phone**: Contact number
   - **Email**: Business email
3. Click **Save Changes**

### Regional Settings
- **Currency**: ZMW (Zambian Kwacha) - pre-configured
- **Timezone**: Africa/Lusaka (GMT+2) - pre-configured
- **VAT Rate**: 16% - pre-configured for ZRA compliance

### Hardware Settings
- Test printer connection
- Test cash drawer
- Configure receipt format
- Set default printer

### Backup & Data
- Daily automatic backups
- Manual backup: Export data from Reports page
- Keep backups on external drive for safety

## Zambian VAT Compliance

### ZRA Requirements
The system is designed to comply with Zambia Revenue Authority (ZRA) requirements:

- **VAT Rate**: 16% automatically calculated on all sales
- **VAT PIN**: Configure in Settings (format: PXXXXXXX)
- **Receipt Requirements**: All receipts include:
  - Business name and address
  - VAT PIN number
  - Date and time of sale
  - Itemized list with prices
  - Subtotal, VAT amount, and total
  - Receipt number for tracking

### Monthly VAT Returns
1. Go to **Reports → Financial Summary**
2. Set date range to previous month
3. Note the following for ZRA filing:
   - **Gross Sales**: Total revenue
   - **VAT Collected**: 16% tax amount
   - **Net Sales**: Revenue excluding VAT
4. Export report as CSV for your accountant
5. Keep all receipts for ZRA audit (7 years)

### ZRA Contact Information
- **Phone**: 0211 374 800
- **Website**: www.zra.org.zm
- **Email**: info@zra.org.zm

## Security Best Practices

### Password Security
1. Change default admin password immediately
2. Use strong passwords (8+ characters, mix of letters/numbers)
3. Don't share passwords between users
4. Change passwords every 3 months
5. Never write passwords down

### User Access
1. Create separate account for each cashier
2. Use **Cashier** role for regular staff
3. Limit **Admin** role to managers only
4. Deactivate user accounts when staff leaves
5. Review user list monthly

### Physical Security
1. Lock computer when not in use
2. Keep cash drawer locked when closed
3. Store backup drives in secure location
4. Don't leave system unattended while logged in
5. Log out at end of shift

### Data Protection
1. Daily backups run automatically
2. Weekly manual backup to external drive
3. Monthly backup to cloud storage
4. Test backup restoration quarterly
5. Keep 3 months of backups minimum

## Troubleshooting

### System Issues

#### "Cannot connect to server"
- **Check**: Internet connection
- **Check**: Backend server is running
- **Solution**: Restart backend server
- **Offline Mode**: System works offline, syncs when online

#### Page loading slowly
- **Clear**: Browser cache (Ctrl+Shift+Delete)
- **Close**: Unnecessary browser tabs
- **Check**: Internet speed
- **Restart**: Browser

#### Login not working
- **Check**: Caps Lock is off
- **Check**: Email is correct format
- **Try**: Password reset (contact admin)
- **Clear**: Browser cookies

### Hardware Issues

#### Barcode scanner not reading
1. Check USB connection is secure
2. Try different USB port
3. Test scanner in text editor
4. Clean scanner lens
5. Check barcode is not damaged
6. Restart computer

#### Printer not working
1. Check printer is powered on
2. Check USB cable connection
3. Reload thermal paper
4. Check paper is loaded correctly (thermal side up)
5. Clear any paper jams
6. Restart printer
7. Reinstall printer drivers

#### Cash drawer not opening
1. Check RJ12 cable to printer
2. Check drawer power connection
3. Test from Settings page
4. Try manual key if available
5. Check printer supports cash drawer

### Sales Issues

#### Product not found
- **Check**: Barcode is correct
- **Check**: Product exists in inventory
- **Add**: Product if new item
- **Search**: By name instead of barcode

#### Wrong price showing
- **Edit**: Product to update price
- **Check**: Multiple products with same barcode
- **Verify**: Barcode scanned correctly

#### Receipt not printing
- **Check**: Printer is on and connected
- **Check**: Paper is loaded
- **Test**: Printer from Settings
- **Reprint**: From sales history if needed

## Emergency Procedures

### Power Outage
1. **UPS Battery**: Should provide 30 minutes backup
2. **Complete**: Current sale if possible
3. **Save**: All work (auto-saves every transaction)
4. **Shutdown**: Computer properly when UPS low
5. **Manual**: Record sales on paper if extended outage
6. **Resume**: Enter manual sales when power returns

### Internet Down
1. **Continue**: System works offline
2. **Sales**: Saved locally, sync when online
3. **Reports**: May show cached data
4. **Cloud**: Features unavailable until online
5. **Backup**: Local data safe

### Hardware Failure

#### Printer Failure
1. **Manual**: Write receipts by hand
2. **Spare**: Keep extra thermal paper rolls
3. **Reprint**: From sales history when fixed
4. **Contact**: Hardware supplier for repair

#### Computer Crash
1. **Restart**: Computer
2. **Check**: Last sale completed
3. **Verify**: Cash drawer count
4. **Resume**: Operations normally
5. **Report**: To IT if recurring

#### Scanner Failure
1. **Manual**: Enter barcodes by typing
2. **Search**: Products by name
3. **Spare**: Keep backup scanner if possible
4. **Continue**: Sales without interruption

### Data Loss Prevention
1. **Auto-save**: Every transaction saved immediately
2. **Daily Backup**: Runs automatically at midnight
3. **External**: Weekly backup to USB drive
4. **Cloud**: Monthly backup to cloud storage
5. **Recovery**: Contact IT support if data lost

## Support & Contacts

### Technical Support
- **Email**: [Your Support Email]
- **Phone**: [Your Support Number]
- **Hours**: Monday-Friday, 8AM-5PM
- **Emergency**: [24/7 Emergency Number]

### Hardware Suppliers (Zambia)
- **Printers & Scanners**: [Local Supplier Contact]
- **Computer Repairs**: [Local IT Support]
- **Thermal Paper**: Available at most office supply stores

### ZRA Support
- **General**: 0211 374 800
- **VAT Queries**: vat@zra.org.zm
- **Website**: www.zra.org.zm

### Software Updates
- **Check**: Settings page for update notifications
- **Schedule**: Updates during off-hours
- **Backup**: Before applying updates
- **Test**: After updates complete

## Appendix

### Keyboard Shortcuts
- **F1**: Open help
- **F2**: Focus search
- **F3**: New sale (POS page)
- **Ctrl+S**: Save (forms)
- **Esc**: Close modal/cancel

### Common Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| "Product not found" | Barcode not in system | Add product or check barcode |
| "Insufficient stock" | Not enough quantity | Update stock or reduce quantity |
| "Invalid credentials" | Wrong email/password | Check login details |
| "Network error" | No internet connection | Check connection or work offline |
| "Permission denied" | User lacks access | Contact admin for permissions |

### Glossary
- **SKU**: Stock Keeping Unit - unique product identifier
- **POS**: Point of Sale - where sales are made
- **VAT**: Value Added Tax - 16% in Zambia
- **ZRA**: Zambia Revenue Authority - tax authority
- **COGS**: Cost of Goods Sold - product costs
- **UPS**: Uninterruptible Power Supply - battery backup
- **Thermal Paper**: Heat-sensitive receipt paper

### Receipt Format Example
```
================================
    SMILE ENTERPRISE
    Lusaka, Zambia
    +260 97 000 0000
    VAT PIN: P123456789
================================

Date: 04/01/2026 14:35
Receipt: #RCP-2026-0001
Cashier: John Doe

--------------------------------
Product A          x2    ZMW 50.00
Product B          x1    ZMW 30.00
--------------------------------

Subtotal:              ZMW 80.00
VAT (16%):             ZMW 11.03
--------------------------------
TOTAL:                 ZMW 91.03

Payment: CASH
Tendered:             ZMW 100.00
Change:                 ZMW 8.97

================================
   Thank you for your business!
================================
```

---

**Document Version**: 1.0  
**Last Updated**: January 2026  
**For**: Smile Enterprise Inventory System  
**Region**: Zambia
