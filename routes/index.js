const express = require('express');

const router = express.Router();

const auth = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const userIdSchema = { user: { type: 'string', required: true, minLen: 1 } };
const amountSchema = { amount: { type: 'number', required: true, min: 0 } };
const detailSchema = { det: { type: 'string', required: true, minLen: 1 } };
const modeSchema = { mode: { type: 'string', required: true, minLen: 1 } };
const dateSchema = { dat: { type: 'string', required: true, minLen: 1 } };

router.post('/spen', auth, validate(userIdSchema), require('./expenses/spendings'));

router.post('/down', auth, validate(userIdSchema), require('./expenses/reminders'));

router.post('/invest', auth, validate(userIdSchema), require('./expenses/investments'));

router.post('/tran', auth, validate({ ...userIdSchema, ...detailSchema, ...modeSchema, amt: { type: 'number', required: true, min: 0 }, type: { type: 'string', required: true, enum: ['Spending', 'Investment'] } }), require('./expenses/transaction'));

router.post('/rem', auth, validate({ ...userIdSchema, ...detailSchema, ...dateSchema, amt: { type: 'number', required: true, min: 0 } }), require('./expenses/insertReminder'));

router.post('/overview1', auth, validate(userIdSchema), require('./expenses/spendingOverview'));

router.post('/overview2', auth, validate(userIdSchema), require('./expenses/investmentOverview'));

module.exports = router;
