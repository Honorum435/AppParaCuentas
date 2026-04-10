const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const products = [
  // Cervezas
  { name: 'Santa Fe', price: 4300, category: 'Cervezas' },
  { name: 'Santa Fe Pilsen', price: 4300, category: 'Cervezas' },
  { name: 'Budweiser', price: 4300, category: 'Cervezas' },
  { name: 'Stella', price: 5300, category: 'Cervezas' },
  { name: 'Heineken', price: 5300, category: 'Cervezas' },
  { name: 'Lata cerveza', price: 2500, category: 'Cervezas' },

  // Gaseosas 1.5L
  { name: 'Coca-Cola 1.5L', price: 3500, category: 'Gaseosas 1.5L' },
  { name: 'Fanta 1.5L', price: 3500, category: 'Gaseosas 1.5L' },
  { name: 'Pepsi 1.5L', price: 3500, category: 'Gaseosas 1.5L' },
  { name: '7 Up 1.5L', price: 3500, category: 'Gaseosas 1.5L' },
  { name: 'Aquarius 1.5L', price: 3500, category: 'Gaseosas 1.5L' },

  // Gaseosas grandes
  { name: 'Coca Retornable 2L', price: 3700, category: 'Gaseosas 2L' },

  // Gaseosas 500ml
  { name: 'Coca-Cola 500ml', price: 2500, category: 'Gaseosas 500ml' },
  { name: 'Pepsi 500ml', price: 2500, category: 'Gaseosas 500ml' },
  { name: '7 Up 500ml', price: 2500, category: 'Gaseosas 500ml' },

  // Aguas
  { name: 'Agua 2L', price: 2500, category: 'Aguas' },
  { name: 'Agua 1.5L', price: 1500, category: 'Aguas' },

  // Bebidas deportivas
  { name: 'Gatorade', price: 1500, category: 'Bebidas deportivas' },
  { name: 'Powerade', price: 1500, category: 'Bebidas deportivas' },

  // Galletitas
  { name: 'Saladix', price: 2000, category: 'Galletitas' },
  { name: '9 de Oro', price: 1800, category: 'Galletitas' },
  { name: 'Don Satur', price: 2000, category: 'Galletitas' },
  { name: 'Melba', price: 2000, category: 'Galletitas' },
  { name: 'Oreo', price: 3700, category: 'Galletitas' },
  { name: 'Formis', price: 2000, category: 'Galletitas' },
  { name: 'Cereal Mix', price: 2800, category: 'Galletitas' },
  { name: 'Cerealitos', price: 2000, category: 'Galletitas' },
  { name: 'Rex', price: 2000, category: 'Galletitas' },
  { name: 'Surtidas', price: 3800, category: 'Galletitas' },

  // Snacks
  { name: 'Papas', price: 1000, category: 'Snacks' },
  { name: 'Mani', price: 1000, category: 'Snacks' },
  { name: 'Palitos', price: 2000, category: 'Snacks' },
  { name: 'Mani Saborizadas', price: 1200, category: 'Snacks' },
  { name: 'Barritas', price: 1300, category: 'Snacks' },

  // Comida
  { name: 'Pizza', price: 8000, category: 'Comida' },
  { name: 'Sandw Mila', price: 3500, category: 'Comida' },
  { name: 'JyQ', price: 3000, category: 'Comida' },
  { name: 'Ensal de Fruto', price: 3200, category: 'Comida' },
  { name: 'Sandw Mila Completo', price: 8000, category: 'Comida' },
  { name: 'JyQ chico', price: 2000, category: 'Comida' },

  // Golosinas
  { name: 'Caramelos bolsa', price: 1400, category: 'Golosinas' },
  { name: 'Mogul', price: 1000, category: 'Golosinas' },
  { name: 'Mentitas', price: 1000, category: 'Golosinas' },
  { name: 'Mogul MAMA', price: 1000, category: 'Golosinas' },
  { name: 'Masti', price: 1200, category: 'Golosinas' },
  { name: 'Rocklets', price: 1200, category: 'Golosinas' },
  { name: 'Bon o Bon', price: 1000, category: 'Golosinas' },
  { name: 'Tatin chico', price: 500, category: 'Golosinas' },
  { name: 'Guimayen', price: 2000, category: 'Golosinas' },
  { name: 'Tatin grande', price: 2000, category: 'Golosinas' },
  { name: 'Turrón', price: 700, category: 'Golosinas' },
  { name: 'Chicles', price: 1000, category: 'Golosinas' },
  { name: 'Pizzeta', price: 4000, category: 'Golosinas' },
  { name: 'Tortas', price: 7000, category: 'Golosinas' },
  { name: 'Porciones (1/4)', price: 2000, category: 'Golosinas' },
  { name: 'Alfajores', price: 6000, category: 'Golosinas' },
];

async function main() {
  console.log('Cargando productos...');

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: 0 }, // force create
      update: {},
      create: product,
    });
  }

  // Use createMany for cleaner approach
  await prisma.product.deleteMany();
  await prisma.product.createMany({ data: products });

  const count = await prisma.product.count();
  console.log(`${count} productos cargados exitosamente.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
