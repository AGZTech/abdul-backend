# Task: Implement Service Entry Module

## Status
- [x] Create `ServiceEntry` Mongoose Model <!-- id: 0 -->
    - Fields: Vehicle details, Customer details, Assigned Employee, Discount.
    - Sub-schema: Services array (Name, Price, Linked Product).
    - Field: `totalAmount` (Calculated).
- [x] Create `ServiceEntry` Controller <!-- id: 1 -->
    - `createServiceEntry`: Calculate totals (fetching product prices) and save.
    - `getAllServiceEntries`: List with populated fields.
    - `getServiceEntryById`: Detail view.
    - `updateServiceEntry`: Re-calculate totals and update.
    - `deleteServiceEntry`: Remove record.
- [x] Create `ServiceEntry` Routes <!-- id: 2 -->
    - Base path: `/api/service-entries`
- [x] Register Route in `loadRoutes.js` <!-- id: 3 -->
