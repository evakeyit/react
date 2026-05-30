import { Router } from 'express';
import { getPool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/stats', async (req, res) => {
  try {
    const pool = await getPool();
    const [[productCount]] = await pool.query('SELECT COUNT(*) AS count FROM Product');
    const [[warehouseCount]] = await pool.query('SELECT COUNT(*) AS count FROM Warehouse');
    const [[transactionCount]] = await pool.query(
      'SELECT COUNT(*) AS count FROM StockTransaction'
    );
    const [[lowStock]] = await pool.query(
      'SELECT COUNT(*) AS count FROM Product WHERE quantityInStock < 10'
    );
    const [[totalValue]] = await pool.query(
      'SELECT COALESCE(SUM(quantityInStock * unitPrice), 0) AS value FROM Product'
    );

    res.json({
      products: productCount.count,
      warehouses: warehouseCount.count,
      transactions: transactionCount.count,
      lowStock: lowStock.count,
      inventoryValue: parseFloat(totalValue.value) || 0,
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

export default router;
