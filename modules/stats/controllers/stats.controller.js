const User = require('../../../models/user.model');
const ServiceEntry = require('../../../models/serviceEntry.model');
const Employee = require('../../../models/employee.model');

/**
 * Get Dashboard Stats
 * GET /api/stats/dashboard
 */
const getDashboardStats = async (req, res) => {
    try {
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));

        const startOfMonth = new Date(new Date().setDate(1));
        startOfMonth.setHours(0, 0, 0, 0);

        const startOfYear = new Date(new Date().getFullYear(), 0, 1);
        startOfYear.setHours(0, 0, 0, 0);

        // Run counts in parallel
        const [
            usersToday,
            usersMonth,
            usersYear,
            pendingCustomersCount
        ] = await Promise.all([
            User.countDocuments({ createdAt: { $gte: startOfDay } }),
            User.countDocuments({ createdAt: { $gte: startOfMonth } }),
            User.countDocuments({ createdAt: { $gte: startOfYear } }),
            // Count unique customers with pending bills
            ServiceEntry.distinct('customerName', {
                paymentStatus: { $in: ['Pending', 'Unpaid'] }
            }).then(customers => customers.length)
        ]);

        res.status(200).json({
            success: true,
            data: {
                customers: {
                    today: usersToday,
                    month: usersMonth,
                    year: usersYear
                },
                pendingBills: pendingCustomersCount
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard stats'
        });
    }
};

/**
 * Get Employee Stats
 * GET /api/stats/employees
 * Query params: name, vehicle
 */
const getEmployeeStats = async (req, res) => {
    try {
        const { name, vehicle } = req.query;
        let employeeFilter = {};

        // 1. Filter by Vehicle (First find matching service entries to get employee IDs)
        if (vehicle) {
            const matchingEntries = await ServiceEntry.distinct('assignedTo', {
                vehicleNumber: { $regex: vehicle, $options: 'i' }
            });
            // Intersection if other filters exist, but here we construct the filter
            employeeFilter._id = { $in: matchingEntries };
        }

        // 2. Filter by Name (Regex on firstName or lastName)
        if (name) {
            const nameRegex = { $regex: name, $options: 'i' };
            const nameQuery = {
                $or: [
                    { firstName: nameRegex },
                    { lastName: nameRegex }
                ]
            };

            if (employeeFilter._id) {
                // If we already have a vehicle filter, we need to AND it
                employeeFilter = {
                    $and: [
                        employeeFilter,
                        nameQuery
                    ]
                };
            } else {
                employeeFilter = nameQuery;
            }
        }

        // Fetch Employees
        const employees = await Employee.find(employeeFilter).lean();

        // Time ranges
        const startOfMonth = new Date(new Date().setDate(1));
        startOfMonth.setHours(0, 0, 0, 0);

        const startOfYear = new Date(new Date().getFullYear(), 0, 1);
        startOfYear.setHours(0, 0, 0, 0);

        // Compute stats for each employee (Promise.all for parallel execution)
        const employeesWithStats = await Promise.all(employees.map(async (emp) => {
            const empId = emp._id || emp.id;

            const [active, monthly, yearly] = await Promise.all([
                // Active: Pending payments
                ServiceEntry.countDocuments({
                    assignedTo: empId,
                    paymentStatus: { $in: ['Pending', 'Unpaid', 'Pending'] } // 'Pending' is default
                }),
                // Monthly: Created this month
                ServiceEntry.countDocuments({
                    assignedTo: empId,
                    date: { $gte: startOfMonth }
                }),
                // Yearly: Created this year
                ServiceEntry.countDocuments({
                    assignedTo: empId,
                    date: { $gte: startOfYear }
                })
            ]);

            return {
                ...emp,
                stats: {
                    active,
                    monthly,
                    yearly
                }
            };
        }));

        res.status(200).json({
            success: true,
            count: employeesWithStats.length,
            data: employeesWithStats
        });

    } catch (error) {
        console.error('Get employee stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch employee stats'
        });
    }
};

/**
 * Get Vehicle Stats (History)
 * GET /api/stats/vehicles
 * Query params: search (vehicle number)
 */
const getVehicleStats = async (req, res) => {
    try {
        const { search } = req.query;
        let matchStage = {};

        if (search) {
            matchStage.vehicleNumber = { $regex: search, $options: 'i' };
        }

        const vehicleStats = await ServiceEntry.aggregate([
            { $match: matchStage },
            { $sort: { date: -1 } }, // Sort by date descending first
            {
                $group: {
                    _id: "$vehicleNumber", // Group by vehicle number
                    lastServiceDate: { $first: "$date" },
                    lastCustomerName: { $first: "$customerName" },
                    totalServices: { $sum: 1 },
                    totalAmountSpent: { $sum: "$totalAmount" }
                }
            },
            { $sort: { lastServiceDate: -1 } } // Sort final results by most recent service
        ]);

        res.status(200).json({
            success: true,
            count: vehicleStats.length,
            data: vehicleStats
        });

    } catch (error) {
        console.error('Get vehicle stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch vehicle stats'
        });
    }
};

module.exports = {
    getDashboardStats,
    getEmployeeStats,
    getVehicleStats
};
