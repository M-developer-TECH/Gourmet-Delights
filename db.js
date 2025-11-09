const mysql = require('mysql2');
require('dotenv').config(); // Add this line to load environment variables

// Create database connection using environment variables
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',   
    user: process.env.DB_USER || 'root',        
    password: process.env.DB_PASSWORD || '',    
    database: process.env.DB_NAME || 'gourmet_db3',
    port: process.env.DB_PORT || 3306,
    charset: 'utf8mb4'
});

// Connect to database
db.connect(err => {
    if (err) {
        console.error('❌ Database connection failed:', err.message);
        console.log('💡 Please check your .env file and ensure MySQL is running');
        console.log('📋 Current DB Config:', {
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            database: process.env.DB_NAME || 'gourmet_db3',
            port: process.env.DB_PORT || 3306
        });
        return;
    }
    console.log('✅ MySQL Connected Successfully!');
    console.log(`📊 Database: ${process.env.DB_NAME || 'gourmet_db'}`);
});

// Handle connection errors
db.on('error', (err) => {
    console.error('❌ Database error:', err);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') {
        console.log('💡 Database connection was lost');
    }
});

module.exports = db;