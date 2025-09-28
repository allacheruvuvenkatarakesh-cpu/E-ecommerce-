// Sample data for testing the e-commerce website
// You can use this to populate your Firestore database with test data

const sampleProducts = [
    {
        name: "Wireless Bluetooth Headphones",
        description: "High-quality wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.",
        price: 99.99,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
        category: "Electronics",
        stock: 50
    },
    {
        name: "Smart Fitness Watch",
        description: "Advanced fitness tracker with heart rate monitoring, GPS, and water resistance. Track your workouts and health metrics.",
        price: 199.99,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
        category: "Electronics",
        stock: 30
    },
    {
        name: "Organic Cotton T-Shirt",
        description: "Comfortable and sustainable organic cotton t-shirt. Available in multiple colors and sizes. Made from 100% organic cotton.",
        price: 24.99,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
        category: "Clothing",
        stock: 100
    },
    {
        name: "Stainless Steel Water Bottle",
        description: "Insulated stainless steel water bottle that keeps drinks cold for 24 hours or hot for 12 hours. BPA-free and eco-friendly.",
        price: 29.99,
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400",
        category: "Home & Kitchen",
        stock: 75
    },
    {
        name: "Wireless Phone Charger",
        description: "Fast wireless charging pad compatible with all Qi-enabled devices. Sleek design with LED indicator.",
        price: 39.99,
        image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400",
        category: "Electronics",
        stock: 60
    },
    {
        name: "Leather Wallet",
        description: "Premium genuine leather wallet with RFID blocking technology. Multiple card slots and cash compartments.",
        price: 49.99,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
        category: "Accessories",
        stock: 40
    },
    {
        name: "Bluetooth Speaker",
        description: "Portable Bluetooth speaker with 360-degree sound and 12-hour battery life. Waterproof and shockproof design.",
        price: 79.99,
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400",
        category: "Electronics",
        stock: 35
    },
    {
        name: "Yoga Mat",
        description: "Non-slip yoga mat made from eco-friendly materials. Extra thick for comfort during workouts and meditation.",
        price: 34.99,
        image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400",
        category: "Sports & Fitness",
        stock: 80
    }
];

// Instructions for adding sample data:
// 1. Open your website and login as admin
// 2. Go to Admin Dashboard
// 3. Click "Add New Product" for each product above
// 4. Copy the details from each product object
// 5. Or use the Firebase Console to add them directly to Firestore

// Alternative: Add directly to Firestore Database
// 1. Go to Firebase Console > Firestore Database
// 2. Create collection: "products"
// 3. Add each product as a document
// 4. Use the field names: name, description, price, image, category, stock, createdAt

console.log("Sample products ready to add:", sampleProducts);
