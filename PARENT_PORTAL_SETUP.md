# Parent Portal Setup Guide

## Overview

Parents can now login to view their child's complete academic progress, including:
- Student profile with counselor details
- CGPA summary with semester comparison
- Visual performance analytics (bar charts, line charts, pie charts)
- Access to previous semester marksheets

## Login Credentials

- **Username**: Student's register number (e.g., `111723202001`)
- **Password**: `parent123` (default for all parents)

## Setup Steps

### 1. Enable Email/Password Authentication (if not already done)

1. Go to [Firebase Console](https://console.firebase.google.com/project/rmk-grading-portal/authentication)
2. Click **Authentication** → **Sign-in method**
3. Enable **Email/Password**
4. Click **Save**

### 2. Register All Parent Accounts

Run the registration script to create parent accounts for all 64 students:

**Option A: From project root**
```bash
cd "C:\Users\savar\Desktop\RMK GRADING PORTAL"
node register-parents.js
```

**Option B: From frontend folder**
```bash
cd frontend
node ../register-parents.js
```

This will:
- Create Firebase Auth accounts for all 64 parents
- Create Firestore documents with parent-student mapping
- Use format: `parent_{regNo}@rmkec.ac.in` as email
- Set default password: `parent123`

**Note**: The script takes about 30-40 seconds to complete.

### 3. Test Parent Login

1. Start your app: `cd frontend && npm start`
2. Navigate to Parent Login (from role selection page)
3. Enter any student register number: `111723202001` to `111723202064`
4. Enter password: `parent123`
5. Click Login

The dashboard will show the student's complete academic profile and performance analytics!

## Features

### 1. Student Profile Card
- **Photo**: Auto-generated avatar with student initials
- **Basic Info**: Name, Register Number
- **Academic Details**: Department, Year, Section
- **Counselor Info**: Name and contact number

### 2. CGPA Summary
- **Current CGPA**: Latest semester CGPA
- **Previous CGPA**: Last semester CGPA
- **Change Indicator**: Shows improvement/decline with color coding
  - Green (+) for improvement
  - Red (-) for decline

### 3. Performance Snapshot

#### Bar Chart - Subject-wise Internal Marks
- Visual comparison of FIAT, SIAT, and MODEL marks
- Color-coded bars:
  - Blue: FIAT
  - Green: SIAT
  - Purple: MODEL
- Shows marks for all subjects side-by-side

#### Line Chart - Progress Trend
- Tracks average marks across internal exams
- Shows improvement trajectory from FIAT → SIAT → MODEL
- Gradient line with data points

#### Pie Chart - Performance Distribution
- Shows total marks distribution across subjects
- Color-coded segments for each subject
- Displays percentage contribution of each subject

### 4. CGPA Trend Chart
- Line chart showing CGPA across all semesters
- Area fill under the line for visual impact
- Data points with CGPA values labeled

### 5. Previous Marksheets
- Grid of downloadable PDF marksheets
- Organized by semester and academic year
- One-click download access

## Data Structure

### Firestore Collections

#### `parents/{studentRegNo}`
```json
{
  "studentRegNo": "111723202001",
  "studentName": "AFRITH SULTHAN A",
  "email": "parent_111723202001@rmkec.ac.in",
  "createdAt": "2024-10-23T18:00:00.000Z"
}
```

#### `students/{regNo}` (already exists)
```json
{
  "regNo": "111723202001",
  "name": "AFRITH SULTHAN A",
  "department": "Computer Science and Business Systems",
  "year": "3rd Year",
  "section": "A",
  "counselor": "Dr. R. Kumar",
  "counselorContact": "+91 98765 43210"
}
```

## Authentication Flow

1. **Parent enters student's register number** (e.g., `111723202001`)
2. **System converts to parent email**: `parent_111723202001@rmkec.ac.in`
3. **Firebase Auth validates** credentials
4. **System fetches student data** from Firestore
5. **Dashboard displays** complete academic profile

## Styling

The parent portal follows the same design system as the rest of the application:

- **Glass morphism cards** (`card-glass` class)
- **RMK color scheme**:
  - Primary blue: `#0D8ABC` (rmk-tamil-blue)
  - Success green: `#10b981`
  - Warning yellow: `#f59e0b`
  - Error red: `#ef4444`
- **Gradient backgrounds** with backdrop blur
- **Responsive design** for mobile, tablet, and desktop
- **Smooth transitions** and hover effects

## Chart Implementation

All charts are implemented using **pure CSS and SVG** (no external libraries required):

### Bar Charts
- CSS-based horizontal bars with gradient fills
- Animated width transitions
- Responsive scaling based on max value

### Line Charts
- SVG polyline elements
- Gradient strokes and area fills
- Interactive data points

### Pie Charts
- SVG path elements with arc calculations
- Color-coded segments
- Center label with total

This approach:
- ✅ No additional dependencies
- ✅ Lightweight and fast
- ✅ Fully customizable
- ✅ Matches website theme perfectly

## Testing Accounts

Test with any of these parent accounts:

```
Student Reg: 111723202001  |  Password: parent123  |  Student: AFRITH SULTHAN A
Student Reg: 111723202050  |  Password: parent123  |  Student: SAVARNA K
Student Reg: 111723202064  |  Password: parent123  |  Student: NIVETHA K
```

## Navigation

Parents can access the portal through:

1. **Home Page** → Select Department → Choose "Parent Login"
2. **Direct URL**: `/parent-login`

## Security Considerations

### Current Setup (Development)
- Default password: `parent123` for all parents
- Email format: `parent_{regNo}@rmkec.ac.in` (not real emails)

### For Production

1. **Unique Passwords**
   - Generate unique passwords for each parent
   - Send via SMS or email
   - Implement password reset flow

2. **Email Verification**
   - Use actual parent email addresses
   - Verify email before allowing login

3. **Firestore Security Rules**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Parents can only read their own child's data
       match /parents/{studentRegNo} {
         allow read: if request.auth != null && 
                       request.auth.token.email == 'parent_' + studentRegNo + '@rmkec.ac.in';
         allow write: if false; // Only admin can write
       }
       
       // Parents can read student data for their child
       match /students/{regNo} {
         allow read: if request.auth != null && 
                       request.auth.token.email == 'parent_' + regNo + '@rmkec.ac.in';
         allow write: if false;
       }
       
       // Parents can read marks for their child
       match /courses/{courseId}/marks/{regNo} {
         allow read: if request.auth != null && 
                       request.auth.token.email == 'parent_' + regNo + '@rmkec.ac.in';
         allow write: if false;
       }
     }
   }
   ```

4. **Rate Limiting**
   - Implement login attempt limits
   - Use Firebase App Check

5. **Session Management**
   - Set appropriate session timeout
   - Implement auto-logout on inactivity

## Troubleshooting

### "Email already in use" error
- Normal if running script multiple times
- Script will skip existing accounts

### "User not found" error
- Ensure Email/Password auth is enabled in Firebase
- Verify registration script completed successfully

### Student data not showing
- Check Firestore `students/{regNo}` collection exists
- Verify student document has required fields

### Charts not displaying
- Check browser console for errors
- Ensure SVG elements are rendering
- Verify data arrays are populated

### Can't access after login
- Check Firebase Auth user is created
- Verify localStorage has `parentData`
- Check browser console for auth errors

## Future Enhancements

- [ ] Real-time marks updates via Firestore listeners
- [ ] Email notifications for new marks/results
- [ ] Attendance tracking and visualization
- [ ] Fee payment history
- [ ] Direct messaging with counselor
- [ ] Mobile app for parents
- [ ] Export reports as PDF
- [ ] Comparison with class average
- [ ] Subject-wise detailed analytics
- [ ] Predictive performance insights

## Support

For issues or questions:
1. Check Firebase Console for auth/database errors
2. Review browser console for JavaScript errors
3. Verify all environment variables are set
4. Ensure Firebase SDK is properly installed

---

**Parent Portal is ready!** Just run the registration script and parents can start accessing their child's academic progress. 🎓👨‍👩‍👧‍👦
