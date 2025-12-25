# Clinic Management System

A comprehensive web application for managing medical appointments, patients, prescriptions, and billing in a clinic. Built with Firebase for authentication, database, and hosting.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Firebase Configuration](#firebase-configuration)
- [Architecture & Design](#architecture--design)
- [Usage Guide](#usage-guide)
- [Testing](#testing)
- [Deployment](#deployment)

## ✨ Features

### Authentication
- ✅ Secure user authentication with Firebase Auth
- ✅ Role-based access control (Doctor/Receptionist)
- ✅ User registration and login
- ✅ Session management

### Receptionist Features
- ✅ **Patient Registration**: Register new patients with complete details
- ✅ **Token Generation**: Automatically generate token numbers for patients
- ✅ **Patient History**: View complete patient history (visits, prescriptions, bills)
- ✅ **Billing Management**: Create and manage bills/charges
- ✅ **View Prescriptions**: Access all doctor prescriptions

### Doctor Features
- ✅ **View Assigned Patients**: See patients assigned via tokens
- ✅ **Patient History**: Access complete patient medical history
- ✅ **Add Diagnosis**: Record patient diagnosis
- ✅ **Prescription Management**: Create and update prescriptions
- ✅ **Update Patient Records**: Modify patient information

### System Features
- ✅ **Token System**: Automatic token number generation per day
- ✅ **Patient History Tracking**: Complete visit history
- ✅ **Prescription Storage**: Digital prescription management
- ✅ **Billing System**: Generate bills with itemized charges
- ✅ **Secure Input Validation**: All inputs validated and sanitized
- ✅ **Action Logging**: Comprehensive logging of all actions

### UI/UX Features
- ✅ Clean medical admin dashboard design
- ✅ Light color theme (white, blue, teal)
- ✅ Fully responsive (Desktop, Tablet, Mobile)
- ✅ Professional healthcare appearance
- ✅ Intuitive navigation

## 🛠 Tech Stack

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS variables
- **JavaScript (ES6+)**: Vanilla JavaScript, no frameworks

### Backend & Services
- **Firebase Authentication**: User authentication
- **Firebase Firestore**: NoSQL database
- **Firebase Hosting**: Static hosting

### Development Tools
- **Git**: Version control
- **GitHub**: Repository hosting

## 📁 Project Structure

```
clinic-management-system/
├── public/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # All styles
│   └── app.js             # Main application logic
├── firebase/
│   └── firebaseConfig.js  # Firebase configuration
├── services/
│   ├── auth.js            # Authentication service
│   ├── patients.js        # Patients CRUD service
│   ├── tokens.js           # Token generation service
│   ├── prescriptions.js    # Prescriptions service
│   └── billing.js          # Billing service
└── README.md              # This file
```

## 🚀 Setup Instructions

### Prerequisites

1. **Node.js** (optional, for local development server)
2. **Firebase Account**: Sign up at [firebase.google.com](https://firebase.google.com)
3. **Git**: For version control
4. **Modern Web Browser**: Chrome, Firefox, Safari, or Edge

### Step 1: Clone or Download the Project

```bash
git clone <your-repository-url>
cd clinic-management-system
```

### Step 2: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add Project" or select an existing project
3. Enable the following services:
   - **Authentication**: 
     - Go to Authentication > Sign-in method
     - Enable "Email/Password"
   - **Firestore Database**:
     - Go to Firestore Database
     - Click "Create database"
     - Start in "Test mode" (for development)
     - Choose a location

### Step 3: Configure Firebase

1. In Firebase Console, go to Project Settings (gear icon)
2. Scroll down to "Your apps" section
3. Click the web icon (`</>`) to add a web app
4. Register your app and copy the configuration object
5. Open `firebase/firebaseConfig.js`
6. Replace the placeholder values with your Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 4: Set Up Firestore Security Rules

Go to Firestore Database > Rules and update:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Patients collection
    match /patients/{patientId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null;
      allow delete: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'receptionist';
    }
    
    // Tokens collection
    match /tokens/{tokenId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null;
      allow delete: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'receptionist';
    }
    
    // Prescriptions collection
    match /prescriptions/{prescriptionId} {
      allow read: if request.auth != null;
      allow create, update, delete: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'doctor';
    }
    
    // Billing collection
    match /billing/{billId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null;
      allow delete: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'receptionist';
    }
  }
}
```

### Step 5: Run the Application

#### Option A: Using a Local Server (Recommended)

If you have Python installed:
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Or using Node.js (http-server):
```bash
npm install -g http-server
http-server -p 8000
```

Then open: `http://localhost:8000/public/`

#### Option B: Direct File Access

Simply open `public/index.html` in your web browser (some features may not work due to CORS).

### Step 6: Create Your First Users

1. Open the application
2. Click "Register"
3. Create a Receptionist account:
   - Enter email and password
   - Select "Receptionist" role
   - Fill in name and phone
4. Create a Doctor account:
   - Enter email and password
   - Select "Doctor" role
   - Fill in name, specialization, and phone

**Note**: In production, you should create users programmatically or through Firebase Console for security.

## 🏗 Architecture & Design

### System Architecture

```
┌─────────────────┐
│   Web Browser   │
│  (HTML/CSS/JS)  │
└────────┬────────┘
         │
         │ HTTP/HTTPS
         │
┌────────▼────────┐
│  Firebase Auth  │ ◄─── Authentication
└────────┬────────┘
         │
┌────────▼────────┐
│  Firestore DB  │ ◄─── Data Storage
└────────────────┘
```

### Application Flow

1. **User Authentication**
   - User logs in via Firebase Auth
   - User role is fetched from Firestore
   - UI is updated based on role (Doctor/Receptionist)

2. **Data Management**
   - Services handle all CRUD operations
   - Data is stored in Firestore collections
   - Real-time updates via Firestore listeners

3. **UI Updates**
   - Event-driven architecture
   - Modular service layer
   - Centralized state management

### Service Layer Architecture

```
app.js (Main Application)
    │
    ├── authService (Authentication)
    ├── patientsService (Patient Management)
    ├── tokensService (Token Generation)
    ├── prescriptionsService (Prescription Management)
    └── billingService (Billing Management)
```

### Data Models

#### User
```javascript
{
  email: string,
  role: 'doctor' | 'receptionist',
  name: string,
  specialization: string (for doctors),
  phone: string,
  createdAt: timestamp
}
```

#### Patient
```javascript
{
  name: string,
  phone: string,
  email: string,
  age: number,
  gender: 'Male' | 'Female' | 'Other',
  address: string,
  bloodGroup: string,
  emergencyContact: string,
  allergies: string[],
  medicalHistory: array,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### Token
```javascript
{
  patientId: string,
  doctorId: string (optional),
  tokenNumber: number,
  date: string (YYYY-MM-DD),
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled',
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### Prescription
```javascript
{
  patientId: string,
  doctorId: string,
  tokenId: string (optional),
  diagnosis: string,
  symptoms: string,
  medicines: array,
  tests: array,
  notes: string,
  followUpDate: date (optional),
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### Bill
```javascript
{
  patientId: string,
  tokenId: string (optional),
  prescriptionId: string (optional),
  items: array,
  subtotal: number,
  tax: number,
  discount: number,
  total: number,
  paymentStatus: 'pending' | 'paid' | 'partial',
  paymentMethod: string,
  notes: string,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Security Considerations

1. **Authentication**: All routes require authentication
2. **Authorization**: Role-based access control
3. **Input Validation**: All inputs are sanitized
4. **Firestore Rules**: Server-side security rules
5. **XSS Prevention**: HTML escaping for user inputs

## 📖 Usage Guide

### For Receptionists

#### Registering a Patient
1. Navigate to "Patients" in the sidebar
2. Click "+ Register Patient"
3. Fill in patient details (name, phone, age, gender are required)
4. Click "Save"
5. Patient is registered and can now receive tokens

#### Generating Tokens
1. Navigate to "Tokens"
2. Click "+ Generate Token"
3. Select a patient
4. Optionally assign to a doctor
5. Click "Generate Token"
6. Token number is automatically assigned

#### Creating Bills
1. Navigate to "Billing"
2. Click "+ Create Bill"
3. Select patient
4. Add bill items (name, price, quantity)
5. Set tax and discount if needed
6. Select payment status and method
7. Click "Create Bill"

#### Viewing Patient History
1. Navigate to "Patients"
2. Click "History" button next to a patient
3. View all tokens, prescriptions, and bills

### For Doctors

#### Viewing Assigned Tokens
1. Navigate to "Tokens"
2. View tokens assigned to you
3. See patient information for each token

#### Creating Prescriptions
1. Navigate to "Prescriptions"
2. Click "+ Add Prescription"
3. Select patient (or use token if available)
4. Enter symptoms and diagnosis
5. Add medicines (format: Name - Dosage - Duration)
6. Add tests if needed
7. Add notes and follow-up date
8. Click "Save Prescription"
9. Token status is automatically updated to "completed"

#### Viewing Patient History
1. Navigate to "Patients"
2. Click "History" to view complete medical history
3. Review previous prescriptions and visits

### Dashboard Features

- **Total Patients**: Count of all registered patients
- **Today's Tokens**: Number of tokens generated today
- **Today's Revenue**: Total revenue from paid bills
- **Pending Tokens**: Tokens waiting to be processed
- **Today's Tokens List**: Quick view of recent tokens

## 🧪 Testing

### Manual Test Cases

#### Authentication Tests

1. **User Registration**
   - ✅ Register as Receptionist
   - ✅ Register as Doctor with specialization
   - ✅ Register with invalid email (should fail)
   - ✅ Register with weak password (should fail)

2. **User Login**
   - ✅ Login with correct credentials
   - ✅ Login with incorrect password (should fail)
   - ✅ Login with non-existent email (should fail)

3. **Logout**
   - ✅ Logout successfully
   - ✅ Verify user is redirected to login screen

#### Patient Management Tests

1. **Register Patient**
   - ✅ Register patient with all required fields
   - ✅ Register patient without required fields (should fail)
   - ✅ Register patient with duplicate phone (should fail)
   - ✅ Verify patient appears in list

2. **View Patient History**
   - ✅ View complete history (tokens, prescriptions, bills)
   - ✅ Verify all data is displayed correctly

#### Token Management Tests

1. **Generate Token**
   - ✅ Generate token for patient
   - ✅ Verify token number is sequential
   - ✅ Verify token resets daily
   - ✅ Assign token to doctor

2. **Token Status**
   - ✅ Update token status
   - ✅ Verify status changes are reflected

#### Prescription Tests

1. **Create Prescription**
   - ✅ Create prescription with diagnosis
   - ✅ Add medicines in correct format
   - ✅ Add tests
   - ✅ Verify token status updates to completed

2. **View Prescription**
   - ✅ View prescription details
   - ✅ Verify all information is displayed

#### Billing Tests

1. **Create Bill**
   - ✅ Create bill with multiple items
   - ✅ Calculate totals correctly
   - ✅ Apply tax and discount
   - ✅ Update payment status

2. **View Bill**
   - ✅ View bill details
   - ✅ Verify calculations

### Automated Testing (Future Enhancement)

Consider adding:
- Unit tests for services
- Integration tests for Firebase operations
- E2E tests with Cypress or Playwright

## 🚀 Deployment

### Deploy to Firebase Hosting

1. **Install Firebase CLI**:
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**:
   ```bash
   firebase login
   ```

3. **Initialize Firebase in your project**:
   ```bash
   firebase init hosting
   ```
   - Select your Firebase project
   - Set public directory as `public`
   - Configure as single-page app: No
   - Set up automatic builds: No

4. **Deploy**:
   ```bash
   firebase deploy --only hosting
   ```

5. **Access your app**:
   Your app will be available at: `https://YOUR_PROJECT_ID.web.app`

### Environment Configuration

For production:
1. Update Firestore security rules (see Step 4 in Setup)
2. Configure CORS if needed
3. Set up custom domain (optional)
4. Enable Firebase Analytics (optional)

## 📝 Logging

The application includes comprehensive logging:

- **Info Logs**: User actions, data loading
- **Error Logs**: Failed operations, errors
- **Warn Logs**: Warnings and important notices

All logs are timestamped and can be viewed in the browser console.

## 🔒 Security Best Practices

1. **Never commit Firebase config with real credentials to public repos**
2. **Use environment variables for sensitive data**
3. **Implement proper Firestore security rules**
4. **Validate all user inputs**
5. **Use HTTPS in production**
6. **Regularly update dependencies**

## 🐛 Troubleshooting

### Common Issues

1. **Firebase not initialized**
   - Check `firebaseConfig.js` has correct values
   - Verify Firebase SDK is loaded

2. **Authentication not working**
   - Check Email/Password is enabled in Firebase Console
   - Verify Firestore rules allow user creation

3. **Data not loading**
   - Check Firestore security rules
   - Verify user is authenticated
   - Check browser console for errors

4. **Token generation not working**
   - Verify Firestore rules allow token creation
   - Check date format is correct

5. **CORS errors**
   - Use a local server instead of file://
   - Check Firebase configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- Your Name/Team

## 🙏 Acknowledgments

- Firebase for providing excellent backend services
- Modern web standards for making this possible

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check the documentation
- Review Firebase documentation

---

**Built with ❤️ for efficient clinic management**

