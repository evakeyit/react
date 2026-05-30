import { Router } from 'express';
import { getPool } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

function parseReportDate(dateParam) {
  if (!dateParam || !/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    return null;
  }
  return dateParam;
}

function validateDateRange(startDate, endDate) {
  if (!startDate || !endDate) {
    return 'Start date and end date are required (YYYY-MM-DD).';
  }
  if (startDate > endDate) {
    return 'Start date cannot be after end date.';
  }
  return null;
}

async function buildRangeReport(pool, startDate, endDate) {
  const [transactions] = await pool.query(
    `SELECT * FROM StockTransaction
     WHERE DATE(transactionDate) BETWEEN ? AND ?
     ORDER BY transactionDate ASC`,
    [startDate, endDate]
  );

  const [[txnSummary]] = await pool.query(
    `SELECT
       COUNT(*) AS totalCount,
       COALESCE(SUM(CASE WHEN transactionType = 'IN' THEN quantityMoved ELSE 0 END), 0) AS totalIn,
       COALESCE(SUM(CASE WHEN transactionType = 'OUT' THEN quantityMoved ELSE 0 END), 0) AS totalOut,
       COALESCE(SUM(CASE WHEN transactionType = 'TRANSFER' THEN quantityMoved ELSE 0 END), 0) AS totalTransfer
     FROM StockTransaction
     WHERE DATE(transactionDate) BETWEEN ? AND ?`,
    [startDate, endDate]
  );

  const [products] = await pool.query('SELECT * FROM Product ORDER BY productName');

  const [lowStockProducts] = await pool.query(
    'SELECT * FROM Product WHERE quantityInStock < 10 ORDER BY quantityInStock ASC'
  );

  const [warehouses] = await pool.query('SELECT * FROM Warehouse ORDER BY warehouseName');

  const [[inventory]] = await pool.query(
    `SELECT
       COUNT(*) AS productCount,
       COALESCE(SUM(quantityInStock), 0) AS totalUnits,
       COALESCE(SUM(quantityInStock * unitPrice), 0) AS totalValue
     FROM Product`
  );

  const [productsReceivedInRange] = await pool.query(
    'SELECT * FROM Product WHERE dateReceived BETWEEN ? AND ? ORDER BY dateReceived, productName',
    [startDate, endDate]
  );

  return {
    startDate,
    endDate,
    isSingleDay: startDate === endDate,
    generatedAt: new Date().toISOString(),
    summary: {
      transactions: {
        count: txnSummary.totalCount,
        stockIn: txnSummary.totalIn,
        stockOut: txnSummary.totalOut,
        transfers: txnSummary.totalTransfer,
      },
      inventory: {
        productCount: inventory.productCount,
        totalUnits: inventory.totalUnits,
        totalValue: parseFloat(inventory.totalValue) || 0,
        lowStockCount: lowStockProducts.length,
      },
      warehouses: warehouses.length,
      productsReceivedInRange: productsReceivedInRange.length,
    },
    transactions,
    productsReceivedInRange,
    lowStockProducts,
    products,
    warehouses,
  };
}

router.get('/range', async (req, res) => {
  try {
    const startDate = parseReportDate(req.query.startDate);
    const endDate = parseReportDate(req.query.endDate);
    const rangeError = validateDateRange(startDate, endDate);
    if (rangeError) {
      return res.status(400).json({ message: rangeError });
    }

    const pool = await getPool();
    const report = await buildRangeReport(pool, startDate, endDate);
    res.json(report);
  } catch (err) {
    console.error('Range report error:', err);
    res.status(500).json({ message: 'Failed to generate report' });
  }
});

router.get('/daily', async (req, res) => {
  try {
    const parsed = parseReportDate(req.query.date);
    if (req.query.date && !parsed) {
      return res.status(400).json({ message: 'Invalid date. Use YYYY-MM-DD.' });
    }
    const reportDate = parsed || new Date().toISOString().slice(0, 10);

    const pool = await getPool();
    const report = await buildRangeReport(pool, reportDate, reportDate);
    res.json({ ...report, reportDate });
  } catch (err) {
    console.error('Daily report error:', err);
    res.status(500).json({ message: 'Failed to generate daily report' });
  }
});

export default router;
