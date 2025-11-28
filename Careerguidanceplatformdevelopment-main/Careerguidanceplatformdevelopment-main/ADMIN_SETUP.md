# Admin Account Setup Guide

## Problem: Cannot Login as Admin

If you're having trouble logging in as an admin, follow these steps to create and verify your admin account.

## Method 1: Create Admin Account via Registration (Recommended)

1. **Register a new account** through the app:
   - Go to `/register`
   - Use **your own email address** (the one you want for admin)
   - Choose any role (it doesn't matter, we'll change it)
   - Complete registration

2. **Go to Firebase Console**:
   - Open [Firebase Console](https://console.firebase.google.com/)
   - Select your project: `institution-app-66082`
   - Go to **Firestore Database**

3. **Update the user document**:
   - Find the `users` collection
   - Locate the document with your email
   - Edit the document and set:
     ```
     role: "admin"
     status: "approved"
     emailVerified: true
     ```

4. **Verify in Authentication**:
   - Go to **Authentication** > **Users**
   - Find your user
   - Click the three dots menu
   - Select "Verify email" if not already verified

## Method 2: Create Admin Account Manually

1. **Create user in Firebase Authentication**:
   - Go to Firebase Console > **Authentication** > **Users**
   - Click "Add user"
   - Enter email and password
   - Click "Add user"
   - **Copy the User UID** (you'll need this)

2. **Create user document in Firestore**:
   - Go to **Firestore Database**
   - Click "Start collection" (if `users` doesn't exist)
   - Collection ID: `users`
   - Document ID: [Paste the User UID from step 1]
   - Add these fields:
     ```
     uid: [User UID]
     email: [Your email address]
     role: admin
     status: approved
     emailVerified: true
     createdAt: [Current timestamp - use Firestore timestamp]
     ```

## Verify Admin Account

After creating the admin account, verify:

1. **In Firestore** (`users/{uid}`):
   - ✅ `role` = `"admin"` (exactly, case-sensitive)
   - ✅ `status` = `"approved"`
   - ✅ `emailVerified` = `true`
   - ✅ `email` matches your login email

2. **In Authentication**:
   - ✅ User exists
   - ✅ Email is verified (if possible)

## Common Issues

### "User profile not found"
- The user exists in Authentication but not in Firestore
- **Fix**: Create the user document in Firestore as described above

### "User role not assigned"
- The user document exists but `role` field is missing
- **Fix**: Add `role: "admin"` to the Firestore document

### "Invalid email or password"
- Wrong credentials or user doesn't exist in Authentication
- **Fix**: Check email/password or create user in Authentication first

### "Admin account is not approved"
- The `status` field is not set to `"approved"`
- **Fix**: Update `status: "approved"` in Firestore

## Test Admin Login

1. Use the credentials you set up
2. Go to `/login`
3. Enter email and password
4. You should be redirected to the Admin Dashboard

## Setting Up Your Admin Account

To create an admin account with your own email:

1. **Register through the app** with your email, OR
2. **Create directly in Firebase Console** (see Method 2 above)

**Important**: Use your own authentic email address that you have access to. This email will be used for:
- Login credentials
- Password reset emails
- Account verification
- Important notifications

See `SETUP_YOUR_EMAIL.md` for detailed instructions on setting up your admin account with your own email.

## Still Having Issues?

1. **Check browser console** for error messages
2. **Check Firebase Console** for authentication errors
3. **Verify Firestore security rules** allow reading user documents
4. **Check network tab** to see if API calls are failing

## Firestore Security Rules

Make sure your Firestore rules allow reading user documents:

```javascript
match /users/{userId} {
  allow read: if request.auth != null;
  allow write: if request.auth.uid == userId || 
                  get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
}
```

