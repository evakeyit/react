import { Router } from 'express';
import { getPool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const VALID_TYPES = ['IN', 'OUT', 'TRANSFER'];

router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const [rows] = await pool.query(
      'SELECT * FROM StockTransaction ORDER BY transactionDate DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Get transactions error:', err);
    res.status(500).json({ message: 'Failed to fetch transactions' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const [rows] = await pool.query(
      'SELECT * FROM StockTransaction WHERE transactionId = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Get transaction error:', err);
    res.status(500).json({ message: 'Failed to fetch transaction' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { transactionDate, quantityMoved, transactionType } = req.body;

    if (!transactionDate || quantityMoved === undefined || !transactionType) {
      return res.status(400).json({ message: 'All transaction fields are required' });
    }
    if (!VALID_TYPES.includes(transactionType)) {
      return res
        .status(400)
        .json({ message: 'Transaction type must be IN, OUT, or TRANSFER' });
    }

    const pool = await getPool();
    const [result] = await pool.query(
      `INSERT INTO StockTransaction (transactionDate, quantityMoved, transactionType)
       VALUES (?, ?, ?)`,
      [transactionDate, parseInt(quantityMoved, 10), transactionType]
    );

    const [rows] = await pool.query(
      'SELECT * FROM StockTransaction WHERE transactionId = ?',
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Create transaction error:', err);
    res.status(500).json({ message: 'Failed to create transaction' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { transactionDate, quantityMoved, transactionType } = req.body;
    const pool = await getPool();
    const [existing] = await pool.query(
      'SELECT * FROM StockTransaction WHERE transactionId = ?',
      [req.params.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    const type = transactionType ?? existing[0].transactionType;
    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ message: 'Invalid transaction type' });
    }

    await pool.query(
      `UPDATE StockTransaction SET transactionDate = ?, quantityMoved = ?, transactionType = ?
       WHERE transactionId = ?`,
      [
        transactionDate ?? existing[0].transactionDate,
        quantityMoved !== undefined
          ? parseInt(quantityMoved, 10)
          : existing[0].quantityMoved,
        type,
        req.params.id,
      ]
    );

    const [rows] = await pool.query(
      'SELECT * FROM StockTransaction WHERE transactionId = ?',
      [req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error('Update transaction error:', err);
    res.status(500).json({ message: 'Failed to update transaction' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const [result] = await pool.query(
      'DELETE FROM StockTransaction WHERE transactionId = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    console.error('Delete transaction error:', err);
    res.status(500).json({ message: 'Failed to delete transaction' });
  }
});

export default router;
