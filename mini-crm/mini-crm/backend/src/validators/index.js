import { body, param } from 'express-validator';

export const registerValidator = [
  body('email').isEmail(),
  body('name').isString().isLength({ min: 3 }),
  body('password').isLength({ min: 6 }),
  body('role').optional().isIn(['admin','agent']),
];

export const loginValidator = [
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
];

export const leadCreateValidator = [
  body('name').isString().isLength({ min: 2 }),
  body('email').optional().isEmail(),
  body('status').optional().isIn(['New','In Progress','Closed Won','Closed Lost']),
  body('source').optional().isString(),
  body('assignedAgent').optional().isString(),
];

export const leadUpdateValidator = [
  param('id').isMongoId(),
];

export const customerCreateValidator = [
  body('name').isString().isLength({ min: 2 }),
  body('email').optional().isEmail(),
  body('owner').optional().isString(),
];

export const taskCreateValidator = [
  body('title').isString().isLength({ min: 2 }),
  body('relatedType').isIn(['Lead','Customer']),
  body('relatedId').isMongoId(),
  body('status').optional().isIn(['Open','In Progress','Done']),
  body('priority').optional().isIn(['Low','Medium','High']),
];
