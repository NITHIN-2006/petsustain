# Admin Setup Guide

## Default Admin Account

A default admin account is automatically created when the server starts.

### Default Credentials

```
Email: admin@petsustain.com
Password: Admin@123
```

**⚠️ IMPORTANT SECURITY NOTICE:**
- These are default credentials for initial setup only
- Change the password immediately after first login
- For production, create a new admin account and delete this default one

### How to Login

1. Go to the PET SUSTAIN application
2. Click "Get Started" or "Login"
3. Enter the default credentials above
4. You'll be automatically directed to the Admin Dashboard

## Creating Additional Admin Accounts

### Option 1: Register as Admin

1. Click "Get Started" on the landing page
2. Fill in your details
3. Select "I am a Donor" (this is just a placeholder)
4. Complete registration
5. Contact the system administrator to upgrade your account to admin role

### Option 2: Direct Database Access

If you have access to the Supabase dashboard:

1. Go to Authentication > Users
2. Create a new user or select an existing user
3. Edit the user's metadata
4. Add or update the `role` field to `"admin"`
5. Save changes
6. The user can now access the admin panel

### Admin Panel Features

Once logged in as admin, you can:

- **Manage NGOs**: Add and verify shelters and NGO partners
- **Manage Riders**: Add and verify delivery personnel
- **Verify Test Results**: Approve or reject quality test results

### Default Test Credentials

For testing purposes, you can create accounts with these roles:

- **User/Donor**: role = "user"
- **Rider**: role = "rider"  
- **Admin**: role = "admin"

All user roles are stored in the user_metadata in Supabase Auth.
