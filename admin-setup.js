// Admin Setup Script
// Run this in your browser console after logging in as the user you want to make admin

// Make current user admin
async function makeCurrentUserAdmin() {
    if (!currentUser) {
        console.log('Please login first');
        return;
    }
    
    try {
        await db.collection('users').doc(currentUser.uid).update({
            isAdmin: true
        });
        console.log('User is now admin!');
        showNotification('You are now an admin!');
    } catch (error) {
        console.error('Error making user admin:', error);
    }
}

// Usage:
// 1. Login to your website
// 2. Open browser console (F12)
// 3. Paste this code and run: makeCurrentUserAdmin()
