import { validationResult } from 'express-validator';
import * as tellerModel from '../models/tellerModel.js';

const TELLER_TABLES = {
  teller1: 'teller1_records',
  teller2: 'teller2_records'
};

function tableForType(type) {
  return TELLER_TABLES[type] || TELLER_TABLES.teller1;
}

export async function createRecord(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { tellerType, data } = req.body;
    const table = tableForType(tellerType);
    const record = await tellerModel.createTellerRecord(table, { userId: req.user.sub, data });
    res.status(201).json({ record });
  } catch (err) {
    next(err);
  }
}

export async function getAllRecords(req, res, next) {
  try {
    const tellerType = req.query.tellerType || 'teller1';
    const table = tableForType(tellerType);
    const isAdmin = req.user.role === 'Admin';
    const records = await tellerModel.getTellerRecords(table, { userId: req.user.sub, isAdmin });
    res.json({ records });
  } catch (err) {
    next(err);
  }
}

export async function updateRecord(req, res, next) {
  try {
    const { id } = req.params;
    const { tellerType, data } = req.body;
    const table = tableForType(tellerType);
    const existing = await tellerModel.getTellerRecordById(table, id);
    if (!existing) return res.status(404).json({ message: 'Record not found' });
    if (existing.user_id !== req.user.sub && req.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' });
    const updated = await tellerModel.updateTellerRecord(table, id, { data });
    res.json({ updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteRecord(req, res, next) {
  try {
    const { id } = req.params;
    const tellerType = req.query.tellerType || 'teller1';
    const table = tableForType(tellerType);
    const existing = await tellerModel.getTellerRecordById(table, id);
    if (!existing) return res.status(404).json({ message: 'Record not found' });
    if (existing.user_id !== req.user.sub && req.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' });
    await tellerModel.deleteTellerRecord(table, id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
}
