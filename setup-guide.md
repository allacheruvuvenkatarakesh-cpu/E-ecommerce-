# Firebase Setup Guide for E-Commerce Project

## Your Firebase Configuration
Your project is already configured with the following Firebase project:
- **Project ID**: ecommerce-899d8
- **Auth Domain**: ecommerce-899d8.firebaseapp.com

## Step-by-Step Setup

### 1. Enable Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **ecommerce-899d8**
3. Go to **Authentication** > **Sign-in method**
4. Enable **Email/Password** authentication
5. Click **Save**

### 2. Enable Firestore Database
1. In Firebase Console, go to **Firestore Database**
2. Click **Create database**
3. Choose **Start in production mode**
4. Select a location (choose closest to your users)
5. Click **Done**

### 3. Set up Security Rules
1. Go to **Firestore Database** > **Rules**
2. Replace the existing rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read and write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Products are readable by all authenticated users
    match /products/{productId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
    
    // Orders are readable by the user who created them and admins
    match /orders/{orderId} {
      allow read, write: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         (exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
          get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true));
    }
  }
}
```

3. Click **Publish**

### 4. Create Admin User
1. Open your website and register a regular user account
2. Go to Firebase Console > **Firestore Database**
3. Find the **users** collection
4. Click on the user document you just created
5. Add a new field:
   - **Field name**: `isAdmin`
   - **Field type**: `boolean`
   - **Value**: `true`
6. Click **Save**

### 5. Add Sample Products (Optional)
You can add products through the admin dashboard or manually in Firestore:

**Option A: Through Admin Dashboard**
1. Login as admin
2. Go to Admin Dashboard
3. Click "Add New Product"
4. Fill in product details

**Option B: Manual Firestore Entry**
1. Go to Firestore Database
2. Click **Start collection**
3. Collection ID: `products`
4. Add documents with these fields:
   - `name` (string)
   - `description` (string)
   - `price` (number)
   - `image` (string - URL)
   - `category` (string)
   - `stock` (number)
   - `createdAt` (timestamp)

## Testing Your Setup

### 1. Test User Registration
1. Open your website
2. Click "Register"
3. Fill in the registration form
4. Check if user appears in Firestore Database > users collection

### 2. Test Admin Login
1. Make sure you've set `isAdmin: true` for a user
2. Go to admin login page
3. Login with that user's credentials
4. You should see the admin dashboard

### 3. Test Product Management
1. Login as admin
2. Go to Admin Dashboard > Products
3. Click "Add New Product"
4. Add a product with all required fields
5. Check if product appears in Firestore Database > products collection

### 4. Test User Flow
1. Login as regular user
2. Browse products
3. Add items to cart
4. Place an order
5. Check if order appears in Firestore Database > orders collection

## Troubleshooting

### Common Issues:

1. **"Permission denied" errors**
   - Check Firestore security rules
   - Make sure user is authenticated
   - Verify admin user has `isAdmin: true`

2. **Authentication not working**
   - Check if Email/Password auth is enabled
   - Verify Firebase configuration in script.js

3. **Products not loading**
   - Check if Firestore database is created
   - Verify security rules allow reading products

4. **Admin access denied**
   - Ensure user document has `isAdmin: true` field
   - Check if user is properly authenticated

## Your Project is Ready!

Once you complete these steps, your e-commerce website will be fully functional with:
- User registration and authentication
- Product browsing and cart functionality
- Order placement and tracking
- Admin product and order management
- Secure data storage with Firebase

## Next Steps:
1. Complete the Firebase setup above
2. Test all functionality
3. Add your own products
4. Customize the design if needed
5. Deploy to a web hosting service
