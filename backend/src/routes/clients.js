const { Router } = require('express');
const { body, param, validationResult } = require('express-validator');
const prisma = require('../db');

const router = Router();

// Obtener todos los clientes con su saldo
router.get('/', async (req, res) => {
  try {
    const clients = await prisma.client.findMany({
      include: {
        transactions: true,
      },
      orderBy: { name: 'asc' },
    });

    const result = clients.map((client) => {
      const balance = client.transactions.reduce((acc, t) => {
        return t.type === 'PURCHASE' ? acc + t.amount : acc - t.amount;
      }, 0);
      const { transactions, ...clientData } = client;
      return { ...clientData, balance };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
});

// Obtener un cliente con sus transacciones y saldo
router.get('/:id', [param('id').isInt()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const client = await prisma.client.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        transactions: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    const balance = client.transactions.reduce((acc, t) => {
      return t.type === 'PURCHASE' ? acc + t.amount : acc - t.amount;
    }, 0);

    res.json({ ...client, balance });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener cliente' });
  }
});

// Crear cliente
router.post(
  '/',
  [body('name').trim().notEmpty().withMessage('El nombre es requerido')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const client = await prisma.client.create({
        data: {
          name: req.body.name,
          phone: req.body.phone || null,
        },
      });
      res.status(201).json(client);
    } catch (error) {
      res.status(500).json({ error: 'Error al crear cliente' });
    }
  }
);

// Actualizar cliente
router.put(
  '/:id',
  [
    param('id').isInt(),
    body('name').trim().notEmpty().withMessage('El nombre es requerido'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const client = await prisma.client.update({
        where: { id: parseInt(req.params.id) },
        data: {
          name: req.body.name,
          phone: req.body.phone || null,
        },
      });
      res.json(client);
    } catch (error) {
      res.status(500).json({ error: 'Error al actualizar cliente' });
    }
  }
);

// Eliminar cliente
router.delete('/:id', [param('id').isInt()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    await prisma.client.delete({
      where: { id: parseInt(req.params.id) },
    });
    res.json({ message: 'Cliente eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar cliente' });
  }
});

module.exports = router;
