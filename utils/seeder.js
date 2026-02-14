const User = require('../models/user.model');

/**
 * Creates a default Super Admin user.
 * Uncomment the call to this function in server.js to run it.
 */
const createSuperAdmin = async () => {
    try {
        const superAdminData = {
            name: 'Super Admin',
            email: 'admin@gmail.com',
            password: 'admin@123',
            role: 'super_admin'
        };

        console.log('🔄 [SEEDER] Checking Super Admin status...');

        const existingUser = await User.findOne({ email: superAdminData.email });

        if (existingUser) {
            if (existingUser.role === 'super_admin') {
                console.log(`ℹ️  [SEEDER] User '${superAdminData.email}' already exists and is a Super Admin. No action needed.`);
            } else {
                console.log(`⚠️ [SEEDER] User '${superAdminData.email}' exists but has role '${existingUser.role}'.`);
                console.log('🔄 [SEEDER] Promoting user to Super Admin...');
                existingUser.role = 'super_admin';
                // Password is not updated on promotion to preserve existing user's credentials unless explicitly requested
                // If you want to force update password, uncomment: existingUser.password = superAdminData.password; 
                await existingUser.save();
                console.log('✅ [SEEDER] User successfully promoted to Super Admin.');
            }
        } else {
            console.log('🆕 [SEEDER] User not found. Creating new Super Admin...');
            await User.create(superAdminData);
            console.log('✅ [SEEDER] Super Admin created successfully.');
        }
    } catch (error) {
        console.error('❌ [SEEDER] Error creating Super Admin:', error.message);
    }
};

module.exports = createSuperAdmin;
