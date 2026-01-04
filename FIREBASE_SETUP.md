# Firebase Setup Guide

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select existing project
3. Follow the setup wizard

## 2. Enable Firestore Database

1. In Firebase Console, go to **Build** > **Firestore Database**
2. Click "Create database"
3. Choose **Start in test mode** (we'll add security rules later)
4. Select a location close to your users
5. Click "Enable"

## 3. Get Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to "Your apps" section
3. Click the **Web** icon (`</>`) to add a web app
4. Register your app with a nickname (e.g., "RMK Grading Portal")
5. Copy the configuration values from `firebaseConfig` object

## 4. Configure Environment Variables

1. Open `frontend/.env` file
2. Replace placeholder values with your actual Firebase credentials:

```env
REACT_APP_FIREBASE_API_KEY=AIza...
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abc123
```

3. **Important**: Never commit `.env` to version control (it's already in `.gitignore`)

## 5. Set Firestore Security Rules

In Firebase Console > Firestore Database > Rules, replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Students collection - read by all, write by authenticated users
    match /students/{regNo} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Courses collection
    match /courses/{courseId} {
      allow read: if true;
      allow write: if request.auth != null;
      
      // Marks subcollection - prevent writes after course is submitted
      match /marks/{regNo} {
        allow read: if true;
        allow write: if request.auth != null && 
                      (!exists(/databases/$(database)/documents/courses/$(courseId)) ||
                       get(/databases/$(database)/documents/courses/$(courseId)).data.submitted != true);
      }
    }
  }
}
```

**For development/testing**, you can use more permissive rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **Warning**: The permissive rules above allow anyone to read/write. Use only for development!

## 6. Firestore Data Structure

### Collections

#### `students/{regNo}`
```json
{
  "regNo": "111723202001",
  "name": "AFRITH SULTHAN A"
}
```

#### `courses/{courseId}`
```json
{
  "submitted": true,
  "submittedAt": "2024-10-23T14:15:30.000Z"
}
```

#### `courses/{courseId}/marks/{regNo}`
```json
{
  "regNo": "111723202001",
  "name": "AFRITH SULTHAN A",
  "fiat": "85",
  "siat": "78",
  "model": "82",
  "endsem": "90",
  "updatedAt": "2024-10-23T14:15:30.000Z"
}
```

## 7. Start Development Server

After configuring `.env`:

```bash
cd frontend
npm start
```

The app will automatically connect to Firebase using your credentials.

## 8. Test the Integration

1. Open the app in browser
2. Navigate to Staff Dashboard
3. Select a course
4. Enter marks for students
5. Click **Save** - marks are saved to Firestore
6. Click **Submit** - course is locked, inputs become disabled
7. Refresh the page - marks should persist

## 9. View Data in Firebase Console

1. Go to Firebase Console > Firestore Database
2. You should see:
   - `students` collection with student documents
   - `courses` collection with course documents
   - Each course has a `marks` subcollection

## 10. Optional: Enable Firebase Authentication

For production, you should add authentication:

1. Firebase Console > **Build** > **Authentication**
2. Click "Get started"
3. Enable **Email/Password** or other providers
4. Update security rules to check `request.auth.uid`

## Troubleshooting

### "Firebase: Error (auth/api-key-not-valid)"
- Check that `REACT_APP_FIREBASE_API_KEY` is correct
- Ensure no extra spaces in `.env` file

### "Missing or insufficient permissions"
- Check Firestore security rules
- For development, use permissive rules (see step 5)

### Changes to `.env` not reflecting
- Restart the development server (`Ctrl+C` then `npm start`)
- Clear browser cache

### CORS errors
- Ensure your domain is authorized in Firebase Console > Project Settings > Authorized domains

## Security Best Practices

1. **Never commit `.env`** - it contains sensitive credentials
2. **Use environment-specific configs** - different Firebase projects for dev/staging/prod
3. **Implement proper authentication** - don't rely on security through obscurity
4. **Restrict Firestore rules** - use the restrictive rules from step 5 in production
5. **Monitor usage** - check Firebase Console > Usage to detect abuse
6. **Set up billing alerts** - Firebase has generous free tier, but set alerts just in case

## Next Steps

- Add Firebase Authentication for staff login
- Implement role-based access control (RBAC)
- Add audit logs for mark submissions
- Set up Firebase Cloud Functions for server-side validation
- Configure backup/export for Firestore data
