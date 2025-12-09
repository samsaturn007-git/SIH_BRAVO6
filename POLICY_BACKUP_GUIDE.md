# Policy Backup & Restore Guide

## Overview
Your Air Quality Policy Management system now includes a robust backup and restore system to ensure your policies persist even when rebuilding the React application.

## Why Do Policies Disappear When Rebuilding?

**LocalStorage** is browser-specific and session-based storage. When you:
- Run `npm run build` (production build)
- Clear browser data
- Switch to a different browser or incognito mode
- Use a different browser profile

...the localStorage data is either cleared or not accessible, causing your policies to disappear.

## Three-Layer Persistence Solution

### 1. Primary Storage (Automatic)
- **Location**: Browser localStorage under key `'saved_policies'`
- **Behavior**: Automatically saves every time you create or modify a policy
- **Limitation**: Browser-specific, cleared on rebuilds

### 2. Backup Storage (Automatic)
- **Location**: Browser localStorage under key `'policies_backup'`
- **Behavior**: Automatically creates a backup copy after every save
- **Purpose**: Redundancy in case primary storage gets corrupted
- **Auto-Restore**: Automatically restores from backup if primary is empty

### 3. File Export/Import (Manual - **RECOMMENDED FOR REBUILDS**)

#### How to Backup Before Rebuilding:

1. **Navigate to Policy Dashboard**
   - Go to the Policy Dashboard page
   - You'll see your saved policies list

2. **Click Export Button**
   - Look for the green **"Export"** button (with download icon)
   - Click it to download your policies
   - File will be saved as: `air-quality-policies-backup-YYYY-MM-DD.json`
   - **Save this file somewhere safe on your computer**

3. **Rebuild Your App**
   - Run `npm run build` or `npm run dev` or whatever rebuild command
   - Your browser localStorage will be cleared

4. **Click Import Button**
   - Go back to Policy Dashboard
   - Click the blue **"Import"** button (with upload icon)
   - Select your saved `.json` backup file
   - Your policies will be restored!

## Features of Import/Export

### Export:
- ✅ Downloads a timestamped JSON file
- ✅ Includes all policy data (scenarios, simulations, metadata)
- ✅ Human-readable format (can inspect in text editor)
- ✅ Creates backup automatically before export

### Import:
- ✅ Intelligently merges with existing policies
- ✅ Avoids duplicates (checks policy IDs)
- ✅ Shows count of imported vs. existing policies
- ✅ Validates file format before importing
- ✅ Creates backup automatically after import

## Best Practices

1. **Export regularly** - Especially before:
   - Rebuilding the application
   - Making major changes
   - Testing new features
   - End of work session

2. **Keep multiple backups**
   - Export files are timestamped
   - Keep a few recent exports for safety

3. **Share with team**
   - Export files can be shared via email, cloud storage, etc.
   - Team members can import the same policies

4. **Version control**
   - You can commit exported JSON files to git
   - Track policy changes over time

## Troubleshooting

### "Policies still disappear after refresh"
- Make sure you're not clearing browser cache/data
- Check browser console for errors (F12 → Console tab)

### "Import button does nothing"
- Ensure file is valid JSON format
- Check file was exported from this application
- Look for error messages in browser console

### "Can't find the Export/Import buttons"
- They're on the Policy Dashboard page
- Located to the right of the filter buttons (All, Active, Draft, etc.)
- Export is green with download icon
- Import is blue with upload icon

## Technical Details

### Storage Keys:
- Primary: `localStorage.getItem('saved_policies')`
- Backup: `localStorage.getItem('policies_backup')`

### File Format:
JSON array of policy objects with structure:
```json
[
  {
    "id": "unique-id",
    "name": "Policy Name",
    "status": "active",
    "timestamp": 1234567890,
    "policy": { /* full policy data */ }
  }
]
```

### Automatic Features:
- ✅ Auto-backup on every save
- ✅ Auto-restore on empty primary
- ✅ Console logging for debugging
- ✅ Try-catch error handling

## Support

If you encounter issues:
1. Check browser console (F12 → Console)
2. Look for messages starting with "[Policy Storage]"
3. Verify exported file is valid JSON
4. Try exporting and importing a single test policy first

---

**Remember**: For cross-rebuild persistence, always export your policies before rebuilding! 🚀
