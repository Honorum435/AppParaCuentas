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
