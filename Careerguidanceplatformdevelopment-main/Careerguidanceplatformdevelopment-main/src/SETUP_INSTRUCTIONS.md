# Career Guidance and Employment Integration Platform
## Setup Instructions for Lesotho

This is a comprehensive Career Guidance and Employment Integration Web Application Platform for Lesotho institutions.

## 🚀 Features

### Admin Module
- Login and dashboard
- Manage higher learning institutions (approve, suspend, delete)
- Manage companies (approve, suspend, delete)
- View system-wide statistics and reports
- Monitor all registered users

### Institute Module
- Registration with email verification
- Add and manage faculties
- Add and manage courses
- View and manage student applications
- Admit, reject, or waitlist students
- Publish admissions
- Update institution profile

### Student Module
- Registration with email verification
- Browse and apply for courses (unlimited applications)
- View application status and admission results
- Upload academic transcripts and certificates
- Browse and apply for jobs
- Receive job notifications based on qualifications
- Download transcript feature

### Company Module
- Registration with email verification
- Post job opportunities with requirements
- View automatically filtered qualified applicants based on:
  - Academic performance
  - Extra certificates
  - Work experience
  - Relevance to job post
- Manage job postings
- Interview-ready applicants only

## 📋 Prerequisites

- Node.js (v16 or higher)
- Firebase Account
- Git

## 🔧 Firebase Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `career-connect-lesotho`
4. Enable Google Analytics (optional)
5. Create project

### Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get Started"
3. Enable **Email/Password** sign-in method
4. Save

### Step 3: Create Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create Database"
3. Start in **Test Mode** (for development)
4. Choose location closest to Lesotho (e.g., `africa-south1`)
5. Click "Enable"

### Step 4: Enable Storage

1. In Firebase Console, go to **Storage**
2. Click "Get Started"
3. Start in **Test Mode**
4. Click "Done"

### Step 5: Get Firebase Configuration

1. In Firebase Console, click the gear icon ⚙️ > Project Settings
2. Scroll down to "Your apps"
3. Click the web icon (</>) to add a web app
4. Register app with nickname: `career-connect-web`
5. Copy the Firebase configuration object

### Step 6: Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 📦 Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd career-connect-lesotho

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔐 Create Admin Account

To create the first admin account, you need to manually add it to Firestore:

1. Go to Firestore Database in Firebase Console
2. Click "Start collection"
3. Collection ID: `users`
4. Add document with these fields:
   ```
   uid: [Copy from Authentication > Users after manual creation]
   email: admin@careerconnect.ls
   role: admin
   status: approved
   createdAt: [current timestamp]
   emailVerified: true
   ```

OR

Register through the app and manually change the `role` field to `admin` in Firestore.

## 🏗️ Firestore Security Rules

Update your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId || 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Courses collection
    match /courses/{courseId} {
      allow read: if true;
      allow write: if request.auth != null && 
                      (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'institute' ||
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    
    // Applications collection
    match /applications/{applicationId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.studentId;
      allow update, delete: if request.auth != null && 
                               (request.auth.uid == resource.data.studentId ||
                                request.auth.uid == resource.data.instituteId ||
                                get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    
    // Jobs collection
    match /jobs/{jobId} {
      allow read: if true;
      allow write: if request.auth != null && 
                      (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'company' ||
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    
    // Transcripts collection
    match /transcripts/{transcriptId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == request.resource.data.studentId;
    }
    
    // Faculties collection
    match /faculties/{facultyId} {
      allow read: if true;
      allow write: if request.auth != null && 
                      (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'institute' ||
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    
    // Job Applications collection
    match /jobApplications/{applicationId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.studentId;
      allow update, delete: if request.auth != null && 
                               (request.auth.uid == resource.data.studentId ||
                                request.auth.uid == resource.data.companyId);
    }
  }
}
```

## 📤 Storage Security Rules

Update your Storage security rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /transcripts/{userId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 🌐 Deployment

### Deploy to Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase
firebase init

# Select:
# - Hosting
# - Use existing project
# - Public directory: dist
# - Single-page app: Yes
# - GitHub deployment: No

# Build the project
npm run build

# Deploy
firebase deploy
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

## 🎨 Default Lesotho Data

The application includes:
- Sesotho names for demo users (Thabo, Palesa, Lerato, Mpho, etc.)
- Lesotho universities (NUL, Lerotholi Polytechnic, Limkokwing, etc.)
- Local industry types and sectors

## 📝 Usage Notes

### For Students:
1. Register with email verification
2. Browse institutions and courses
3. Apply to unlimited courses at any institution
4. Upload transcript after completion
5. Apply for jobs (only with uploaded transcript)

### For Institutions:
1. Register and wait for admin approval
2. Add faculties and courses
3. Review student applications
4. Admit/reject students
5. Manage waiting lists

### For Companies:
1. Register and wait for admin approval
2. Post job opportunities
3. View auto-filtered qualified candidates
4. Manage applications

### For Admins:
1. Login with admin credentials
2. Approve/reject institution and company registrations
3. Manage all users
4. View system statistics

## 🐛 Troubleshooting

### Email Verification Not Sending
- Check Firebase Authentication settings
- Enable Email/Password provider
- Verify email templates in Authentication > Templates

### Uploads Not Working
- Check Storage rules
- Verify Storage is enabled in Firebase Console
- Check file size limits (default 10MB)

### Firestore Permission Denied
- Verify Firestore rules are updated
- Check user authentication status
- Ensure user role is correctly set

## 📧 Support

For issues and questions, please contact:
- Email: [Your support email address]
- GitHub Issues: [Your Repo URL]

**Note**: Replace `[Your support email address]` with your actual support email.

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ for Lesotho Education System
