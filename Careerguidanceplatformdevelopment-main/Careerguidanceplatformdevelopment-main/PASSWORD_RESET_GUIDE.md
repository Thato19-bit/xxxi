# Password Reset Guide

There are several ways to update/reset passwords in Firebase. Choose the method that works best for your situation.

## Method 1: Password Reset via App (Recommended for Users)

This is the easiest method for end users:

1. **Go to Login Page**
   - Navigate to `/login` in your app
   - Click "Forgot password?" link

2. **Enter Your Email**
   - Enter the email address associated with your account
   - Click "Send Reset Link"

3. **Check Your Email**
   - Firebase will send a password reset email
   - Click the link in the email (valid for 1 hour)
   - Enter your new password
   - You'll be redirected to login

## Method 2: Manual Password Reset in Firebase Console (For Admins)

If you need to reset a password manually as an administrator:

### Steps:

1. **Go to Firebase Console**
   - Open [Firebase Console](https://console.firebase.google.com/)
   - Select your project: `institution-app-66082`

2. **Navigate to Authentication**
   - Click **Authentication** in the left sidebar
   - Click **Users** tab

3. **Find the User**
   - Search for the user by email
   - Click on the user to view details

4. **Reset Password**
   - Click the three dots menu (⋮) next to the user
   - Select **"Reset password"**
   - Firebase will send a password reset email to the user
   - The user must click the link in the email to set a new password

### Alternative: Set Temporary Password

If you need to set a password directly (requires Firebase Admin SDK or CLI):

**Note**: Firebase Console doesn't allow direct password setting for security reasons. You'll need to use one of these methods:

- Use the password reset email (Method 2 above)
- Use Firebase Admin SDK (for backend/server)
- Use Firebase CLI (see Method 3)

## Method 3: Using Firebase CLI

If you have Firebase CLI installed:

```bash
# Install Firebase CLI (if not installed)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Use Firebase Auth commands (requires Admin SDK setup)
# Note: Direct password setting requires Admin SDK
```

**Note**: Direct password setting via CLI also requires Admin SDK configuration, which is typically done on a server/backend.

## Method 4: Change Password While Logged In (In-App)

If you're already logged in, you can change your password:

1. **Add Change Password Feature** (if not already implemented)
   - This would typically be in a user settings/profile page
   - Uses `updatePassword()` from Firebase Auth

2. **Implementation** (if needed):
   ```javascript
   import { updatePassword } from 'firebase/auth';
   import { auth } from './firebase/config';
   
   const changePassword = async (newPassword) => {
     const user = auth.currentUser;
     await updatePassword(user, newPassword);
   };
   ```

## Method 5: For Admin Accounts - Quick Reset

If you're an admin and need to reset your own password:

### Option A: Use Password Reset Email
1. Go to `/forgot-password` in the app
2. Enter your admin email
3. Check email and follow reset link

### Option B: Firebase Console
1. Go to Firebase Console > Authentication > Users
2. Find your admin account
3. Click three dots > "Reset password"
4. Check email and follow reset link

### Option C: Create New Admin Account
If you can't access the email:
1. Create a new user in Firebase Authentication
2. Create corresponding document in Firestore with `role: "admin"`
3. See `ADMIN_SETUP.md` for detailed instructions

## Troubleshooting

### "Password reset email not received"
- Check spam/junk folder
- Verify email address is correct
- Check Firebase Authentication email templates
- Wait a few minutes (emails can be delayed)
- Try resending the reset email

### "Reset link expired"
- Password reset links expire after 1 hour
- Request a new password reset email

### "User not found"
- Verify the email exists in Firebase Authentication
- Check for typos in the email address
- The user may need to register first

### "Too many requests"
- Firebase limits password reset requests
- Wait a few minutes before trying again
- This is a security feature to prevent abuse

## Security Best Practices

1. **Never share passwords** - Always use password reset emails
2. **Use strong passwords** - At least 8 characters, mix of letters, numbers, symbols
3. **Don't reuse passwords** - Use unique passwords for different accounts
4. **Enable 2FA** - Consider enabling two-factor authentication (if available)
5. **Regular updates** - Change passwords periodically

## Firebase Email Templates

You can customize the password reset email:

1. Go to Firebase Console > Authentication
2. Click **Templates** tab
3. Select **"Password reset"**
4. Customize the email template
5. Save changes

## For Developers: Implementing Change Password

If you want to add a "Change Password" feature in your app:

```javascript
// In AuthContext.jsx (already added)
const changePassword = async (newPassword) => {
  if (!currentUser) {
    return { success: false, message: 'You must be logged in.' };
  }
  
  try {
    await updatePassword(currentUser, newPassword);
    return { success: true, message: 'Password updated!' };
  } catch (error) {
    if (error.code === 'auth/requires-recent-login') {
      // User needs to re-authenticate
      return { success: false, message: 'Please log out and log back in first.' };
    }
    return { success: false, message: error.message };
  }
};
```

Then use it in a settings/profile component:

```javascript
const { changePassword } = useAuth();
// Call changePassword(newPassword) when user submits form
```

## Quick Reference

| Method | Who Can Use | When to Use |
|--------|-------------|-------------|
| App Reset Link | Any user | Forgot password |
| Firebase Console | Admin | Reset user's password |
| Change Password (logged in) | Logged in users | Update password while logged in |
| Firebase CLI | Developers | Programmatic password management |

---

**Need Help?** Check the browser console for detailed error messages when using the app's password reset feature.

