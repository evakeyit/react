import { Router } from 'express';
import { getPool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM Product ORDER BY productName');
    res.json(rows);
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
});

router.get('/:code', async (req, res) => {
  try {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM Product WHERE productCode = ?', [
      req.params.code,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Get product error:', err);
    res.status(500).json({ message: 'Failed to fetch product' });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      productCode,
      productName,
      category,
      quantityInStock,
      unitPrice,
      supplierName,
      dateReceived,
    } = req.body;

    if (
      !productCode?.trim() ||
      !productName?.trim() ||
      !category?.trim() ||
      quantityInStock === undefined ||
      unitPrice === undefined ||
      !supplierName?.trim() ||
      !dateReceived
    ) {
      return res.status(400).json({ message: 'All product fields are required' });
    }

    const pool = await getPool();
    await pool.query(
      `INSERT INTO Product (productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        productCode.trim(),
        productName.trim(),
        category.trim(),
        parseInt(quantityInStock, 10),
        parseFloat(unitPrice),
        supplierName.trim(),
        dateReceived,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM Product WHERE productCode = ?', [
      productCode.trim(),
    ]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Product code already exists' });
    }
    console.error('Create product error:', err);
    res.status(500).json({ message: 'Failed to create product' });
  }
});

router.put('/:code', async (req, res) => {
  try {
    const {
      productName,
      category,
      quantityInStock,
      unitPrice,
      supplierName,
      dateReceived,
    } = req.body;

    const pool = await getPool();
    const [existing] = await pool.query('SELECT * FROM Product WHERE productCode = ?', [
      req.params.code,
    ]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await pool.query(
      `UPDATE Product SET productName = ?, category = ?, quantityInStock = ?, unitPrice = ?,
       supplierName = ?, dateReceived = ? WHERE productCode = ?`,
      [
        productName?.trim() ?? existing[0].productName,
        category?.trim() ?? existing[0].category,
        quantityInStock !== undefined
          ? parseInt(quantityInStock, 10)
          : existing[0].quantityInStock,
        unitPrice !== undefined ? parseFloat(unitPrice) : existing[0].unitPrice,
        supplierName?.trim() ?? existing[0].supplierName,
        dateReceived ?? existing[0].dateReceived,
        req.params.code,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM Product WHERE productCode = ?', [
      req.params.code,
    ]);
    res.json(rows[0]);
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ message: 'Failed to update product' });
  }
});

router.delete('/:code', async (req, res) => {
  try {
    const pool = await getPool();
    const [result] = await pool.query('DELETE FROM Product WHERE productCode = ?', [
      req.params.code,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ message: 'Failed to delete product' });
  }
});

export default router;
