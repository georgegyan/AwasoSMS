const express = require('express');
const router = express.Router();
const { getFees, createFee, payFee } = require('../../controllers/feeController');
const { ensureAdminOrTeacher } = require('../../middleware/auth');

// GET /api/fees
router.get('/', getFees);

// POST /api/fees (admin only)
router.post('/', ensureAdminOrTeacher, (req, res, next) => {
  // only allow admin to create fee
  if (!(req.session && req.session.user && req.session.user.role === 'admin')) return res.status(403).json({ error: 'Forbidden' });
  return createFee(req, res, next);
});

// POST /api/fees/pay (admin or teacher)
router.post('/pay', ensureAdminOrTeacher, payFee);

// GET /api/fees/receipt/:payment_id - download PDF receipt (admin/teacher)
router.get('/receipt/:payment_id', ensureAdminOrTeacher, (req, res, next) => {
  return require('../../controllers/feeController').generateReceiptPDF(req, res, next);
});

module.exports = router;
