import { Router } from 'express';
import { getPool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM Warehouse ORDER BY warehouseName');
    res.json(rows);
  } catch (err) {
    console.error('Get warehouses error:', err);
    res.status(500).json({ message: 'Failed to fetch warehouses' });
  }
});

router.get('/:code', async (req, res) => {
  try {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM Warehouse WHERE warehouseCode = ?', [
      req.params.code,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Get warehouse error:', err);
    res.status(500).json({ message: 'Failed to fetch warehouse' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { warehouseCode, warehouseName, warehouseLocation } = req.body;
    if (!warehouseCode?.trim() || !warehouseName?.trim() || !warehouseLocation?.trim()) {
      return res.status(400).json({ message: 'All warehouse fields are required' });
    }

    const pool = await getPool();
    await pool.query(
      'INSERT INTO Warehouse (warehouseCode, warehouseName, warehouseLocation) VALUES (?, ?, ?)',
      [warehouseCode.trim(), warehouseName.trim(), warehouseLocation.trim()]
    );

    const [rows] = await pool.query('SELECT * FROM Warehouse WHERE warehouseCode = ?', [
      warehouseCode.trim(),
    ]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Warehouse code already exists' });
    }
    console.error('Create warehouse error:', err);
    res.status(500).json({ message: 'Failed to create warehouse' });
  }
});

router.put('/:code', async (req, res) => {
  try {
    const { warehouseName, warehouseLocation } = req.body;
    const pool = await getPool();
    const [existing] = await pool.query('SELECT * FROM Warehouse WHERE warehouseCode = ?', [
      req.params.code,
    ]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }

    await pool.query(
      'UPDATE Warehouse SET warehouseName = ?, warehouseLocation = ? WHERE warehouseCode = ?',
      [
        warehouseName?.trim() ?? existing[0].warehouseName,
        warehouseLocation?.trim() ?? existing[0].warehouseLocation,
        req.params.code,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM Warehouse WHERE warehouseCode = ?', [
      req.params.code,
    ]);
    res.json(rows[0]);
  } catch (err) {
    console.error('Update warehouse error:', err);
    res.status(500).json({ message: 'Failed to update warehouse' });
  }
});

router.delete('/:code', async (req, res) => {
  try {
    const pool = await getPool();
    const [result] = await pool.query('DELETE FROM Warehouse WHERE warehouseCode = ?', [
      req.params.code,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }
    res.json({ message: 'Warehouse deleted' });
  } catch (err) {
    console.error('Delete warehouse error:', err);
    res.status(500).json({ message: 'Failed to delete warehouse' });
  }
});

export default router;
