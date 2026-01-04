# Student Authentication Setup Guide

## Overview

All 64 students can now login with their register numbers and a default password.

## Login Credentials

- **Username**: Student's register number (e.g., `111723202001`)
- **Password**: `rmkec123` (default for all students)

## Setup Steps

### 1. Enable Email/Password Authentication in Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/project/rmk-grading-portal)
2. Click **Authentication** in the left menu
3. Click **Get started** (if first time)
4. Go to **Sign-in method** tab
5. Click **Email/Password**
6. Enable the **Email/Password** toggle
7. Click **Save**

### 2. Register All Students

Run the registration script to create accounts for all 64 students:

```bash
cd "C:\Users\savar\Desktop\RMK GRADING PORTAL"
node register-students.js
```

This will:
- Create Firebase Auth accounts for all 64 students
- Create Firestore documents with student details
- Use format: `{regNo}@rmkec.ac.in` as email
- Set default password: `rmkec123`

**Note**: The script takes about 30-40 seconds to complete (with delays to avoid rate limiting).

### 3. Test Student Login

1. Start your app: `cd frontend && npm start`
2. Navigate to Student Login
3. Enter any register number: `111723202001` to `111723202064`
4. Enter password: `rmkec123`
5. Click Login

The dashboard will show the student's actual name!

## Student List

| Register Number | Student Name |
|----------------|--------------|
| 111723202001 | AFRITH SULTHAN A |
| 111723202002 | ASHWIN KARTHIKEYAN PRABAHAR RAJU |
| 111723202003 | ASRITH R |
| 111723202004 | ATMAKURI BHUVANESH |
| 111723202005 | B RAJESH |
| ... | ... |
| 111723202064 | NIVETHA K |

*(Full list of 64 students)*

## How It Works

### Authentication Flow

1. **Student enters register number** (e.g., `111723202001`)
2. **System converts to email**: `111723202001@rmkec.ac.in`
3. **Firebase Auth validates** credentials
4. **System fetches student data** from Firestore `students/{regNo}`
5. **Dashboard displays** student's actual name

### Data Structure

#### Firebase Authentication
- Email: `{regNo}@rmkec.ac.in`
- Password: `rmkec123` (can be changed by student later)

#### Firestore `students/{regNo}`
```json
{
  "regNo": "111723202001",
  "name": "AFRITH SULTHAN A",
  "email": "111723202001@rmkec.ac.in",
  "createdAt": "2024-10-23T14:30:00.000Z"
}
```

## Features Implemented

✅ **Student Login** with register number
✅ **Personalized Dashboard** showing student's name
✅ **Auto-redirect** if not logged in
✅ **Logout functionality**
✅ **Session persistence** across page refreshes
✅ **Protected routes** - can't access dashboard without login

## Security Notes

### Current Setup (Development)
- Default password: `rmkec123` for all students
- Email format: `{regNo}@rmkec.ac.in` (not real emails)

### For Production
Consider implementing:

1. **Password Reset Flow**
   - Allow students to change default password
   - Implement "Forgot Password" feature

2. **Email Verification**
   - Use actual student emails
   - Verify email before allowing login

3. **Firestore Security Rules**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Students can only read their own data
       match /students/{regNo} {
         allow read: if request.auth != null && 
                       request.auth.token.email == regNo + '@rmkec.ac.in';
         allow write: if false; // Only admin can write
       }
       
       // Students can only read their own marks
       match /courses/{courseId}/marks/{regNo} {
         allow read: if request.auth != null && 
                       request.auth.token.email == regNo + '@rmkec.ac.in';
         allow write: if false; // Only staff can write
       }
     }
   }
   ```

4. **Rate Limiting**
   - Prevent brute force login attempts
   - Use Firebase App Check

5. **Session Management**
   - Set session timeout
   - Implement "Remember Me" option

## Troubleshooting

### "Email already in use" error
- This is normal if you run the script multiple times
- The script will skip existing accounts

### "User not found" error
- Make sure you've enabled Email/Password auth in Firebase Console
- Check that the registration script completed successfully

### Student name not showing
- Check that Firestore has the student document
- Verify the `students/{regNo}` collection exists

### Can't login after registration
- Wait 1-2 minutes for Firebase to propagate changes
- Clear browser cache and try again
- Check Firebase Console > Authentication to verify user exists

## Testing Accounts

You can test with any of these accounts:

```
Username: 111723202001  |  Password: rmkec123  |  Name: AFRITH SULTHAN A
Username: 111723202050  |  Password: rmkec123  |  Name: SAVARNA K
Username: 111723202064  |  Password: rmkec123  |  Name: NIVETHA K
```

## Next Steps

- [ ] Implement password change functionality
- [ ] Add "Forgot Password" feature
- [ ] Create admin panel to manage students
- [ ] Add role-based access control (Student vs Staff)
- [ ] Implement email notifications
- [ ] Add two-factor authentication (optional)
