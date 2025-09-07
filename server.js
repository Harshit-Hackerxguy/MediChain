// --- MediChain AI Backend Server ---
// This file contains the complete backend logic for the MediChain AI application.
// It connects to a MySQL database, provides API endpoints for data, and handles user authentication.

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise'); // Using mysql2 library with promise support
const path = require('path');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-super-secret-key-for-medichain'; // Change this in a real application

// --- Middleware Setup ---
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Enable parsing of JSON request bodies
app.use(express.static(path.join(__dirname))); // Serve static files

// --- MySQL Database Connection ---
// !!! IMPORTANT: Replace 'password' with your actual MySQL root password !!!
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'password', // <-- CHANGE THIS TO YOUR MYSQL PASSWORD
    database: 'medichain_db'
};

// Create a connection pool for efficient database connections
const pool = mysql.createPool(dbConfig);

// Function to test the database connection on startup
async function testDbConnection() {
    try {
        const connection = await pool.getConnection();
        console.log("✅ Successfully connected to MySQL database!");
        connection.release();
    } catch (err) {
        console.error("❌ Error connecting to MySQL:", err.message);
        console.error("Please ensure your MySQL server is running and the credentials in dbConfig are correct.");
        process.exit(1); // Exit the application if DB connection fails
    }
}

// --- Hardcoded User Data ---
const users = {
    'admin@example.com': { password: 'adminpassword', role: 'admin' },
    'user@example.com': { password: 'password123', role: 'user' }
};


// --- Authentication Middleware ---
// Verifies the JWT token from the Authorization header
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"
    if (token == null) {
        return res.status(401).json({ message: 'Authentication token is required.' });
    }
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Token is invalid or has expired.' });
        }
        req.user = user; // Add the decoded user payload to the request object
        next();
    });
};

// Checks if the authenticated user has the 'admin' role
const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden: Admin access required.' });
    }
    next();
};


// --- Public API Endpoints (for patient portal) ---

app.get('/api', (req, res) => {
  res.json({ message: 'Welcome to the MediChain AI Backend!' });
});

// GET all hospitals and add mock data for frontend compatibility
app.get('/api/hospitals', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM hospitals');
        // Add mock data required by the frontend that is not in the DB schema
        const hospitalsWithMockData = rows.map(h => ({
            ...h,
            icu_beds: h.icu_beds_available, // Alias for frontend
            wait_time: `${Math.floor(Math.random() * 30) + 5}min`, // Mock data
            distance: `${(Math.random() * 5 + 1).toFixed(1)}km`,   // Mock data
            specialists: ['Cardiology', 'Neurology', 'Orthopedics'] // Mock data
        }));
        res.json(hospitalsWithMockData);
    } catch (error) {
        res.status(500).json({ message: 'Database query failed.', error: error.message });
    }
});

// GET all doctors, join with hospitals, and add mock data
app.get('/api/doctors', async (req, res) => {
    try {
        const sql = `
            SELECT d.id, d.name, d.specialty, d.rating, d.is_available, h.name as hospital 
            FROM doctors d 
            LEFT JOIN hospitals h ON d.hospital_id = h.id
        `;
        const [rows] = await pool.query(sql);
        // Add mock data required by the frontend
        const doctorsWithMockData = rows.map(d => ({
            ...d,
            available: d.is_available, // Alias for frontend
            experience: `${Math.floor(Math.random() * 15) + 5} years`, // Mock data
            next_slot: '2:30 PM' // Mock data
        }));
        res.json(doctorsWithMockData);
    } catch (error) {
        res.status(500).json({ message: 'Database query failed.', error: error.message });
    }
});

// GET all suppliers and add mock data
app.get('/api/suppliers', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, name, category, rating, contact_phone FROM suppliers');
         const suppliersWithMockData = rows.map(s => ({
            ...s,
            contact: s.contact_phone, // Alias for frontend
            products: ['Syringes', 'Masks', 'Gauze'], // Mock data
            delivery_time: '2-4 hours', // Mock data
            availability: 'In Stock' // Mock data
        }));
        res.json(suppliersWithMockData);
    } catch (error) {
        res.status(500).json({ message: 'Database query failed.', error: error.message });
    }
});


// GET inventory, aliasing item_name to item for the frontend
app.get('/api/inventory', async (req, res) => {
    try {
        const sql = `
            SELECT i.id, i.item_name as item, i.category, i.current_stock, i.min_threshold, i.status, s.name as supplier 
            FROM inventory i 
            LEFT JOIN suppliers s ON i.supplier_id = s.id
        `;
        const [rows] = await pool.query(sql);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Database query failed.', error: error.message });
    }
});


// --- Mock Data Endpoints ---
// These endpoints provide hardcoded data for frontend features that don't have a corresponding database table yet.

app.get('/api/pharmacies', (req, res) => {
    res.json([
        { id: 1, name: 'HealthPlus Pharmacy', address: '101 Wellness Rd', open_24h: true, distance: '0.8km' },
        { id: 2, name: 'CareFirst Meds', address: '202 Cure Ave', open_24h: false, distance: '1.5km' }
    ]);
});

app.get('/api/emergency_contacts', (req, res) => {
    res.json([
        { service: 'Ambulance', number: '108', description: 'National Ambulance Service' },
        { service: 'Medical Helpline', number: '102', description: 'General Medical Advice' }
    ]);
});

app.get('/api/organ_donors', (req, res) => {
    res.json([
        { organ: 'Heart', blood_type: 'O+', location: 'Metro City', hospital: 'City General', status: 'Available', match_urgency: 'Critical' },
        { organ: 'Kidney', blood_type: 'A-', location: 'Suburbia', hospital: 'Fortis Healthcare', status: 'Available', match_urgency: 'High' }
    ]);
});

// --- Authentication & Contact Endpoints ---

// POST login a user
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    // --- SERVER-SIDE DEBUGGING ---
    console.log('--- Login Attempt Received ---');
    console.log('Received Email:', email);
    console.log('Received Password:', password);
    // --- END SERVER-SIDE DEBUGGING ---

    const user = users[email];

    if (user && user.password === password) {
        console.log(`Login successful for role: ${user.role}`);
        const accessToken = jwt.sign({ email: email, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
        res.status(200).json({ 
            success: true, 
            message: 'Login successful!', 
            token: accessToken, 
            role: user.role,
            redirectTo: user.role === 'admin' ? '/admin.html' : '/updated-index.html'
        });
    } else {
        console.log('Login failed: Invalid email or password.');
        res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
});


// POST a new contact form submission
app.post('/api/contact', async (req, res) => {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
        return res.status(400).json({ success: false, message: 'Please fill out all fields.' });
    }
    try {
        const sql = 'INSERT INTO contact_submissions (name, email, message) VALUES (?, ?, ?)';
        await pool.query(sql, [name, email, message]);
        res.status(201).json({ success: true, message: 'Your message has been received!' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to submit message.' });
    }
});


// --- ADMIN API Endpoints (Protected) ---

// POST to update bed counts for a hospital
app.post('/api/beds/update', authenticateToken, isAdmin, async (req, res) => {
    const { hospitalId, availableBeds } = req.body;
    try {
        const sql = 'UPDATE hospitals SET beds_available = ? WHERE id = ?';
        const [result] = await pool.query(sql, [availableBeds, hospitalId]);
        if (result.affectedRows > 0) {
             res.json({ success: true, message: 'Bed count updated.' });
        } else {
             res.status(404).json({ success: false, message: 'Hospital not found.' });
        }
    } catch(error) {
        res.status(500).json({ success: false, message: 'Database error.' });
    }
});

// POST to add a new inventory item
app.post('/api/inventory/add', authenticateToken, isAdmin, async (req, res) => {
    const { item, category, current_stock, min_threshold, supplier } = req.body; // 'item' and 'supplier' are names from the form
    
    try {
        // Find supplier ID from supplier name
        let supplier_id = null;
        if (supplier) {
            const [supplierRows] = await pool.query('SELECT id FROM suppliers WHERE name = ?', [supplier]);
            if (supplierRows.length > 0) {
                supplier_id = supplierRows[0].id;
            } else {
                return res.status(400).json({ success: false, message: `Supplier '${supplier}' not found. Please add the supplier first.` });
            }
        }
        
        // Determine stock status
        let status = "Good";
        if (current_stock <= 0) status = "Out of Stock";
        else if (current_stock < min_threshold) status = "Low Stock";

        const sql = 'INSERT INTO inventory (item_name, category, current_stock, min_threshold, status, supplier_id, last_ordered_date) VALUES (?, ?, ?, ?, ?, ?, NOW())';
        const [result] = await pool.query(sql, [item, category, current_stock, min_threshold, status, supplier_id]);
        res.status(201).json({ success: true, message: 'Item added.', id: result.insertId });

    } catch(error) {
        res.status(500).json({ success: false, message: 'Database error.' });
    }
});


// POST to delete an inventory item
app.post('/api/inventory/delete', authenticateToken, isAdmin, async (req, res) => {
    const { id } = req.body;
     try {
        const sql = 'DELETE FROM inventory WHERE id = ?';
        const [result] = await pool.query(sql, [id]);
        if (result.affectedRows > 0) {
             res.json({ success: true, message: 'Item removed.' });
        } else {
             res.status(404).json({ success: false, message: 'Item not found.' });
        }
    } catch(error) {
        res.status(500).json({ success: false, message: 'Database error.' });
    }
});


// --- Start the Server ---
const server = app.listen(PORT, async () => {
    console.log('--- MediChain AI Backend Server ---');
    await testDbConnection(); // Test DB connection before confirming server is ready
    console.log(`✅ Server is running at http://localhost:${PORT}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Error: Port ${PORT} is already in use.`);
        console.error('Please close the application using this port or change the PORT variable in server.js.');
    } else {
        console.error('❌ An error occurred while starting the server:', err);
    }
    process.exit(1);
});

