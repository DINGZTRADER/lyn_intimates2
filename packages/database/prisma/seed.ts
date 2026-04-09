import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const products = [
  {
    name: 'Noir Lace Set',
    slug: 'noir-lace-set',
    description:
      'Elegant black lace bra and brief set designed for comfort, confidence, and everyday luxury.',
    price: 85000,
    compareAtPrice: 98000,
    inventory: 18,
    featured: true,
    images: ['/products/lyn1.png'],
    sizes: ['S', 'M', 'L'],
  },
  {
    name: 'Rose Satin Bralette',
    slug: 'rose-satin-bralette',
    description:
      'Soft-touch satin bralette with adjustable straps and a flattering plunge silhouette.',
    price: 69000,
    compareAtPrice: 79000,
    inventory: 14,
    featured: true,
    images: ['/products/lyn2.png'],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    name: 'Midnight Mesh Bodysuit',
    slug: 'midnight-mesh-bodysuit',
    description:
      'Sheer mesh bodysuit with stretch support and sculpting lines that layer beautifully.',
    price: 120000,
    compareAtPrice: 140000,
    inventory: 10,
    featured: true,
    images: ['/products/lyn3.png'],
    sizes: ['M', 'L', 'XL'],
  },
  {
    name: 'Champagne Comfort Set',
    slug: 'champagne-comfort-set',
    description:
      'Wireless comfort set built for all-day wear with breathable fabric and smooth seams.',
    price: 76000,
    compareAtPrice: 0,
    inventory: 22,
    featured: false,
    images: ['/products/lyn4.png'],
    sizes: ['S', 'M', 'L'],
  },
  {
    name: 'Berry Lounge Bralette',
    slug: 'berry-lounge-bralette',
    description:
      'Relaxed lounge bralette with gentle support and premium stretch cotton for easy movement.',
    price: 58000,
    compareAtPrice: 65000,
    inventory: 20,
    featured: false,
    images: ['/products/lyn5.png'],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    name: 'Ivory Bridal Set',
    slug: 'ivory-bridal-set',
    description:
      'Delicate ivory lace set curated for bridal gifting, photos, and memorable occasions.',
    price: 110000,
    compareAtPrice: 129000,
    inventory: 9,
    featured: true,
    images: ['/products/lyn6.png'],
    sizes: ['S', 'M', 'L'],
  },
  {
    name: 'Mocha Sculpt Shorts',
    slug: 'mocha-sculpt-shorts',
    description:
      'High-waist shaping shorts with smooth edges and targeted support for seamless layering.',
    price: 64000,
    compareAtPrice: 72000,
    inventory: 30,
    featured: false,
    images: ['/products/lyn7.png'],
    sizes: ['M', 'L', 'XL', '2XL'],
  },
  {
    name: 'Blush Everyday Briefs',
    slug: 'blush-everyday-briefs',
    description:
      'Three-pack everyday briefs with soft waistbands, breathable fabric, and no-dig comfort.',
    price: 42000,
    compareAtPrice: 50000,
    inventory: 35,
    featured: false,
    images: ['/products/lyn8.png'],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    name: 'Wine Signature Chemise',
    slug: 'wine-signature-chemise',
    description:
      'A silky chemise with lace trim and adjustable fit tailored for premium evening wear.',
    price: 98000,
    compareAtPrice: 112000,
    inventory: 11,
    featured: true,
    images: ['/products/lyn9.png'],
    sizes: ['S', 'M', 'L'],
  },
  {
    name: 'Sand Seamless Bra',
    slug: 'sand-seamless-bra',
    description:
      'Minimal, smooth, and lightly supportive bra made for invisible wear under fitted looks.',
    price: 61000,
    compareAtPrice: 0,
    inventory: 28,
    featured: false,
    images: ['/products/lyn10.png'],
    sizes: ['S', 'M', 'L', 'XL'],
  },
];

async function main() {
  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: {
        ...product,
        currency: 'UGX',
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
