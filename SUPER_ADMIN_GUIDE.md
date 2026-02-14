# Super Admin Management

## 1. Initial Setup (Bootstrapping)
To create your first Super Admin, you need to uncomment a specific block of code in `server.js`.

1.  Open `server.js`.
2.  Find the commented out lines:
    ```javascript
    // Un-comment the following line to create a super admin user on server start
    // const createSuperAdmin = require('./utils/seeder');
    // createSuperAdmin();
    ```
3.  Uncomment them:
    ```javascript
    // Un-comment the following line to create a super admin user on server start
    const createSuperAdmin = require('./utils/seeder');
    createSuperAdmin();
    ```
4.  **Important**: Before running, check `utils/seeder.js` to set your desired email and password.
5.  Start the server (`npm run dev` or `npm start`). The Super Admin will be created.
6.  **Recommended**: Comment the lines back out after the user is created to prevent unnecessary checks on every startup.

## 2. Security Updates
*   **Public Registration**: Users can no longer register as `admin` via the public `/api/auth/register` endpoint. The `role` field is ignored and defaults to `user`.
*   **Update Restrictions**: Only a `super_admin` can update a user's role. Regular users and standard admins cannot change roles via the API.
*   **API Creation**: Methods to create admins via API are currently disabled/commented out in the codebase.
