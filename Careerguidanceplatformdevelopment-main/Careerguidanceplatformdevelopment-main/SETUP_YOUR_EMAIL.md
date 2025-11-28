# Setting Up Your Own Email for Admin Account

This guide will help you replace the demo email (`admin@careerconnect.ls`) with your own authentic email address.

## Step 1: Choose Your Admin Email

Decide which email address you want to use as your admin account. This should be:
- An email you own and have access to
- An email you can receive verification emails at
- An email you'll remember for logging in

**Example**: `yourname@yourdomain.com` or `admin@yourdomain.com`

## Step 2: Create Admin Account with Your Email

You have two options:

### Option A: Register Through the App (Easiest)

1. **Register a new account**:
   - Go to `/register` in your app
   - Use **your own email address** (the one you want for admin)
   - Choose any role (we'll change it to admin)
   - Set a secure password
   - Complete registration

2. **Update to Admin in Firebase**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project: `institution-app-66082`
   - Go to **Firestore Database**
   - Find the `users` collection
   - Locate the document with your email
   - Edit the document and set:
     ```
     role: "admin"
     status: "approved"
     emailVerified: true
     ```

3. **Verify Email in Authentication**:
   - Go to **Authentication** > **Users**
   - Find your user account
   - Click the three dots menu (⋮)
   - Select "Verify email" if not already verified

### Option B: Create Directly in Firebase Console

1. **Create user in Firebase Authentication**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project: `institution-app-66082`
   - Go to **Authentication** > **Users**
   - Click "Add user"
   - Enter **your email address**
   - Enter a secure password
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

3. **Verify Email**:
   - Go back to **Authentication** > **Users**
   - Find your user
   - Click the three dots menu (⋮)
   - Select "Verify email"

## Step 3: Test Your Admin Login

1. Go to `/login` in your app
2. Enter **your email address**
3. Enter **your password**
4. You should be redirected to the Admin Dashboard

## Step 4: Update Email Templates (Optional)

If you want to customize the emails sent by Firebase:

1. Go to Firebase Console > **Authentication**
2. Click **Templates** tab
3. Customize:
   - **Email address verification** template
   - **Password reset** template
   - **Email change** template (if needed)

You can customize:
- Email subject
- Email body
- Sender name
- Reply-to address

## Step 5: Remove Old Demo Account (Optional)

If you want to remove the old demo admin account:

1. Go to Firebase Console > **Authentication** > **Users**
2. Find `admin@careerconnect.ls` (or any demo account)
3. Click the three dots menu (⋮)
4. Select "Delete user"
5. Go to **Firestore Database** > `users` collection
6. Delete the corresponding document

**Note**: Only delete if you're sure you don't need it anymore!

## Important Notes

### Email Verification
- Your email must be verified to receive password reset emails
- Admin accounts can login without email verification, but it's recommended to verify anyway
- Verification emails come from Firebase, not your app

### Password Security
- Use a strong password (at least 8 characters, mix of letters, numbers, symbols)
- Don't share your admin password
- Consider using a password manager

### Multiple Admin Accounts
You can create multiple admin accounts:
- Each admin needs their own email address
- Each needs a document in Firestore with `role: "admin"`
- All admins have the same permissions

## Troubleshooting

### "Email already in use"
- The email is already registered in Firebase Authentication
- Either use a different email or reset the password for that account

### "Can't receive verification email"
- Check spam/junk folder
- Verify email address is correct
- Check Firebase email sending limits
- Try resending the verification email

### "User profile not found"
- The user exists in Authentication but not in Firestore
- Create the user document in Firestore as described in Step 2

## Security Best Practices

1. **Use a dedicated admin email**: Don't use your personal email if possible
2. **Enable 2FA**: If available, enable two-factor authentication
3. **Regular password changes**: Change your admin password periodically
4. **Monitor access**: Check Firebase Authentication logs regularly
5. **Limit admin accounts**: Only create admin accounts for trusted users

## Next Steps

After setting up your admin account:
1. ✅ Test login with your email
2. ✅ Verify you can access the Admin Dashboard
3. ✅ Test password reset functionality
4. ✅ Update any documentation with your email
5. ✅ Remove demo credentials from the login page (already done)

---

**Your admin account is now set up with your authentic email!** 🎉

