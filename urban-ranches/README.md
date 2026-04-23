# Urban Ranches - Premium Real Estate Website

A comprehensive real estate website with user-facing pages and an admin panel, built with HTML, CSS, JavaScript, and Firebase.

## 🏠 Overview

Urban Ranches is a premium real estate platform specializing in ranch estates, luxury villas, farmhouses, and countryside properties. The website features:

- **User-Facing Website**: Browse properties, save bookmarks, contact agents, and more
- **Admin Panel**: Manage properties, view enquiries, track appointments, and send notifications

## 📁 Project Structure

```
urban-ranches/
│
├── index.html              → Home Page
├── properties.html         → All Listings Page
├── property-detail.html    → Single Property Page
├── bookmarks.html          → Saved Properties Page
├── contact.html            → Contact Page
├── subscribe.html          → Subscription Confirmation
│
├── admin/
│   ├── login.html          → Admin Login
│   ├── dashboard.html      → Admin Dashboard
│   ├── add-property.html   → Add New Property
│   └── manage.html         → Edit / Delete Properties
│
├── css/
│   └── style.css           → Main Stylesheet
├── js/
│   ├── firebase-config.js  → Firebase Configuration
│   ├── main.js             → Main JavaScript
│   ├── admin.js            → Admin Panel JavaScript
│   └── property.js         → Property Utilities
└── assets/
    └── images/             → Property Images
```

## 🚀 Features

### User Website
- ✅ Full-screen cinematic hero section
- ✅ Featured property listings from Firebase
- ✅ Property search and filter functionality
- ✅ Property detail pages with image galleries
- ✅ Like and bookmark functionality
- ✅ Enquiry and appointment booking forms
- ✅ Customer reviews and ratings
- ✅ Email subscription system
- ✅ Contact page with WhatsApp integration
- ✅ Fully responsive design
- ✅ Mobile-friendly navigation

### Admin Panel
- ✅ Secure Firebase Authentication
- ✅ Dashboard with statistics overview
- ✅ Add new properties with image upload
- ✅ Edit and delete properties
- ✅ View enquiries and appointments
- ✅ Email subscriber management
- ✅ Property status management (Published/Draft/Sold)

## 🛠️ Technology Stack

| Purpose | Technology |
|---------|------------|
| Structure | HTML5 |
| Styling | CSS3 |
| Interactivity | Vanilla JavaScript |
| Database | Firebase Firestore |
| Image Storage | Firebase Storage |
| Authentication | Firebase Auth |
| Email Notifications | EmailJS (optional) |
| Icons | Font Awesome |
| Fonts | Google Fonts (Playfair Display + DM Sans) |

## ⚙️ Firebase Setup

1. **Create a Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Firestore Database, Storage, and Authentication

2. **Update Configuration**:
   - Open `js/firebase-config.js`
   - Replace the placeholder config with your Firebase project credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

3. **Set Up Firestore Rules**:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read access to properties for everyone
    match /properties/{propertyId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Allow authenticated users to create enquiries
    match /enquiries/{enquiryId} {
      allow create: if true;
      allow read, update, delete: if request.auth != null;
    }
    
    // Allow authenticated users to manage appointments
    match /appointments/{appointmentId} {
      allow create: if true;
      allow read, update, delete: if request.auth != null;
    }
    
    // Allow anyone to create reviews, only auth to manage
    match /reviews/{reviewId} {
      allow create: if true;
      allow read: if true;
      allow update, delete: if request.auth != null;
    }
    
    // Allow anyone to subscribe, only auth to view
    match /subscribers/{subscriberId} {
      allow create: if true;
      allow read, update, delete: if request.auth != null;
    }
  }
}
```

4. **Set Up Storage Rules**:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /properties/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

5. **Create Admin User**:
   - Go to Firebase Authentication
   - Add a new user with email and password
   - Use these credentials to log in to the admin panel

## 📧 EmailJS Setup (Optional)

To enable email notifications when new properties are published:

1. Create an account at [EmailJS](https://www.emailjs.com/)
2. Create an email template for property notifications
3. Update the `notifySubscribers` function in `admin.js` with your service ID and template ID

## 🚀 Deployment

### Option 1: Firebase Hosting (Recommended)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase Hosting
firebase init hosting

# Deploy
firebase deploy
```

### Option 2: Netlify

1. Drag and drop the project folder to [Netlify Drop](https://app.netlify.com/drop)
2. Your site will be live instantly

### Option 3: GitHub Pages

1. Push the code to a GitHub repository
2. Go to repository Settings > Pages
3. Select the main branch as the source

## 📝 Database Schema

### Properties Collection
```javascript
{
  title: string,
  type: string (Villa/Ranch/Farmhouse/Plot/Apartment),
  location: string,
  price: number,
  area: number,
  areaUnit: string,
  description: string,
  amenities: array,
  images: array,
  status: string (published/draft/sold),
  likes: number,
  views: number,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Enquiries Collection
```javascript
{
  propertyId: string,
  propertyTitle: string,
  name: string,
  phone: string,
  email: string,
  message: string,
  type: string (property/general),
  status: string (new/resolved),
  createdAt: timestamp
}
```

### Appointments Collection
```javascript
{
  propertyId: string,
  propertyTitle: string,
  name: string,
  phone: string,
  date: string,
  time: string,
  status: string (pending/confirmed/cancelled),
  createdAt: timestamp
}
```

### Reviews Collection
```javascript
{
  propertyId: string,
  propertyTitle: string,
  name: string,
  rating: number (1-5),
  comment: string,
  createdAt: timestamp
}
```

### Subscribers Collection
```javascript
{
  email: string,
  active: boolean,
  subscribedAt: timestamp
}
```

## 🎨 Customization

### Colors
Edit CSS variables in `css/style.css`:
```css
:root {
  --terracotta: #C65D3B;
  --forest-green: #2D5A3D;
  --ivory: #FAF8F5;
  --gold: #D4AF37;
  /* ... */
}
```

### Contact Information
Update phone number and email in:
- `index.html` (footer)
- `contact.html`
- `property-detail.html` (WhatsApp link)

## 🔒 Security Notes

1. **Never commit your Firebase config** with real credentials to public repositories
2. **Use environment variables** for sensitive data in production
3. **Regularly update Firestore rules** to match your app's security requirements
4. **Enable Firebase App Check** to prevent abuse

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Credits

- Images: Generated with AI / Unsplash
- Icons: Font Awesome
- Fonts: Google Fonts

---

**Urban Ranches** - Where City Meets the Wild 🏡🌿
