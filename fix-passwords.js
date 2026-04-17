const mysql = require('mysql2/promise');

const updatePasswords = async () => {
    try {
        const correctHash = '$2b$10$EJr8FwwCxYsokroFCqD9j.jvEZndfSbO5RJY.o3YnP15SsV65nd3y'; // Hash for "Admin@123"
        const dbConfig = { host: 'localhost', user: 'root', password: 'Hello@1026' };
        
        console.log("Connecting to MySQL to fix demo accounts...");
        const conn = await mysql.createConnection(dbConfig);
        
        // Fix BookBasket
        await conn.query('USE bookbasket');
        const [bbUsers] = await conn.query('SELECT COUNT(*) as c FROM users');
        await conn.query('UPDATE users SET password = ? WHERE email = "admin@bookbasket.com"', [correctHash]);
        console.log(`✅ BookBasket passwords fixed (Total users: ${bbUsers[0].c})`);

        // Fix ExamEase
        await conn.query('USE examease');
        const [eeUsers] = await conn.query('SELECT COUNT(*) as c FROM users');
        await conn.query('UPDATE users SET password = ? WHERE email IN ("admin@examease.com", "examiner@examease.com", "student@examease.com")', [correctHash]);
        console.log(`✅ ExamEase passwords fixed (Total users: ${eeUsers[0].c})`);

        // Fix VenueVault
        await conn.query('USE venuevault');
        const [vvUsers] = await conn.query('SELECT COUNT(*) as c FROM users');
        await conn.query('UPDATE users SET password = ? WHERE email IN ("admin@venuevault.com", "owner@venuevault.com", "customer@venuevault.com")', [correctHash]);
        console.log(`✅ VenueVault passwords fixed (Total users: ${vvUsers[0].c})`);

        await conn.end();
        console.log("🎉 All Demo Accounts have been updated to use the correct password: Admin@123");
    } catch (err) {
        console.error("❌ Error updating passwords:", err.message);
    }
};

updatePasswords();
