const { Router } = require('express');
const { body, param, validationResult } = require('express-validator');
const prisma = require('../db');

const router = Router();

// Obtener todos los productos activos
router.get('/', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: { active: true },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// Crear producto
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('El nombre es requerido'),
    body('price').isFloat({ gt: 0 }).withMessage('El precio debe ser mayor a 0'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const product = await prisma.product.create({
        data: {
          name: req.body.name,
          price: parseFloat(req.body.price),
          category: req.body.category || 'General',
        },
      });
      res.status(201).json(product);
    } catch (error) {
      res.status(500).json({ error: 'Error al crear producto' });
    }
  }
);

// Actualizar producto
router.put(
  '/:id',
  [
    param('id').isInt(),
    body('name').trim().notEmpty().withMessage('El nombre es requerido'),
    body('price').isFloat({ gt: 0 }).withMessage('El precio debe ser mayor a 0'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const product = await prisma.product.update({
        where: { id: parseInt(req.params.id) },
        data: {
          name: req.body.name,
          price: parseFloat(req.body.price),
          category: req.body.category || 'General',
        },
      });
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: 'Error al actualizar producto' });
    }
  }
);

// Desactivar producto
router.delete('/:id', [param('id').isInt()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    await prisma.product.update({
      where: { id: parseInt(req.params.id) },
      data: { active: false },
    });
    res.json({ message: 'Producto desactivado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al desactivar producto' });
  }
});

module.exports = router;
