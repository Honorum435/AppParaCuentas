const { Router } = require('express');
const { body, param, validationResult } = require('express-validator');
const prisma = require('../db');

const router = Router();

// Obtener transacciones de un cliente
router.get('/client/:clientId', [param('clientId').isInt()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const transactions = await prisma.transaction.findMany({
      where: { clientId: parseInt(req.params.clientId) },
      orderBy: { createdAt: 'desc' },
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener transacciones' });
  }
});

// Crear compra (el cliente debe)
router.post(
  '/purchase',
  [
    body('clientId').isInt().withMessage('ID de cliente inválido'),
    body('amount').isFloat({ gt: 0 }).withMessage('El monto debe ser mayor a 0'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const transaction = await prisma.transaction.create({
        data: {
          clientId: parseInt(req.body.clientId),
          type: 'PURCHASE',
          amount: parseFloat(req.body.amount),
          description: req.body.description || null,
        },
      });
      res.status(201).json(transaction);
    } catch (error) {
      res.status(500).json({ error: 'Error al registrar compra' });
    }
  }
);

// Crear pago (el cliente abona)
router.post(
  '/payment',
  [
    body('clientId').isInt().withMessage('ID de cliente inválido'),
    body('amount').isFloat({ gt: 0 }).withMessage('El monto debe ser mayor a 0'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const transaction = await prisma.transaction.create({
        data: {
          clientId: parseInt(req.body.clientId),
          type: 'PAYMENT',
          amount: parseFloat(req.body.amount),
          description: req.body.description || null,
        },
      });
      res.status(201).json(transaction);
    } catch (error) {
      res.status(500).json({ error: 'Error al registrar pago' });
    }
  }
);

// Eliminar transacción
router.delete('/:id', [param('id').isInt()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    await prisma.transaction.delete({
      where: { id: parseInt(req.params.id) },
    });
    res.json({ message: 'Transacción eliminada' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar transacción' });
  }
});

module.exports = router;
