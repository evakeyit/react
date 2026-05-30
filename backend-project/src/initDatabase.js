import { getConnectionWithoutDb } from './config/db.js';

const DB_NAME = process.env.DB_NAME || 'SMS';

export async function initializeDatabase() {
  const connection = await getConnectionWithoutDb();

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.query(`USE \`${DB_NAME}\``);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS Product (
        productCode VARCHAR(50) PRIMARY KEY,
        productName VARCHAR(200) NOT NULL,
        category VARCHAR(100) NOT NULL,
        quantityInStock INT NOT NULL DEFAULT 0,
        unitPrice DECIMAL(12, 2) NOT NULL,
        supplierName VARCHAR(200) NOT NULL,
        dateReceived DATE NOT NULL
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS Warehouse (
        warehouseCode VARCHAR(50) PRIMARY KEY,
        warehouseName VARCHAR(200) NOT NULL,
        warehouseLocation VARCHAR(300) NOT NULL
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS StockTransaction (
        transactionId INT AUTO_INCREMENT PRIMARY KEY,
        transactionDate DATETIME NOT NULL,
        quantityMoved INT NOT NULL,
        transactionType ENUM('IN', 'OUT', 'TRANSFER') NOT NULL
      )
    `);

    console.log(`Database "${DB_NAME}" is ready.`);
  } finally {
    await connection.end();
  }
}
