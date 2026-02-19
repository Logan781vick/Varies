import express from 'express';
import { body } from 'express-validator';
import authenticate from '../middleware/authMiddleware.js';
import { createRecord, getAllRecords, updateRecord, deleteRecord } from '../controllers/tellerController.js';

const router = express.Router();

router.use(authenticate);

router.post('/create', [ body('tellerType').isIn(['teller1','teller2']).optional(), body('data').notEmpty() ], createRecord);
router.get('/all', getAllRecords);
router.put('/update/:id', [ body('data').notEmpty() ], updateRecord);
router.delete('/delete/:id', deleteRecord);

export default router;
