import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import {
  Role, User, Category, Product, SiteSetting,
} from './entities';

/**
 * Seed script for local development.
 * Run: npx ts-node src/database/seed.ts
 */
async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/atm_crackers',
    entities: [__dirname + '/entities/*.entity{.ts,.js}'],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('📦 Connected to database');

  const roleRepo = dataSource.getRepository(Role);
  const userRepo = dataSource.getRepository(User);
  const categoryRepo = dataSource.getRepository(Category);
  const productRepo = dataSource.getRepository(Product);
  const settingsRepo = dataSource.getRepository(SiteSetting);

  // =================== ROLES ===================
  const roles = await roleRepo.save([
    { name: 'ADMIN', description: 'Full system access', permissions: { all: true } },
    { name: 'STAFF', description: 'Staff-level access (POS, orders, inventory)', permissions: { pos: true, orders: true, inventory: true } },
    { name: 'CUSTOMER', description: 'Customer access', permissions: { shop: true } },
  ]);
  console.log('✅ Roles seeded');

  const adminRole = roles.find((r) => r.name === 'ADMIN')!;
  const staffRole = roles.find((r) => r.name === 'STAFF')!;

  // =================== USERS ===================
  const hashedPassword = await bcrypt.hash('admin123', 12);

  await userRepo.save([
    {
      name: 'Admin User',
      email: 'admin@atmcrackers.com',
      password: hashedPassword,
      roleId: adminRole.id,
      isActive: true,
    },
    {
      name: 'Staff User',
      email: 'staff@atmcrackers.com',
      password: hashedPassword,
      roleId: staffRole.id,
      isActive: true,
    },
  ]);
  console.log('✅ Users seeded');

  // =================== CATEGORIES ===================
  const categories = await categoryRepo.save([
    { name: 'Sparklers', slug: 'sparklers', description: 'Beautiful sparklers for celebrations', sortOrder: 1, isActive: true },
    { name: 'Aerial Shots', slug: 'aerial-shots', description: 'Sky-lighting aerial fireworks', sortOrder: 2, isActive: true },
    { name: 'Ground Spinners', slug: 'ground-spinners', description: 'Spinning ground fireworks', sortOrder: 3, isActive: true },
    { name: 'Flower Pots', slug: 'flower-pots', description: 'Colorful flower pot crackers', sortOrder: 4, isActive: true },
    { name: 'Gift Boxes', slug: 'gift-boxes', description: 'Curated gift box collections', sortOrder: 5, isActive: true },
    { name: 'Fancy Crackers', slug: 'fancy-crackers', description: 'Premium fancy fireworks', sortOrder: 6, isActive: true },
    { name: 'Bombs & Sounds', slug: 'bombs-sounds', description: 'Sound crackers and atom bombs', sortOrder: 7, isActive: true },
  ]);
  console.log('✅ Categories seeded');

  // =================== PRODUCTS ===================
  const productData = [
    // Sparklers
    { name: '10cm Color Sparklers (Box of 10)', slug: '10cm-color-sparklers', sku: 'SPK-001', price: 50, stockQuantity: 500, categoryId: categories[0].id, isFeatured: true },
    { name: '15cm Electric Sparklers (Box of 5)', slug: '15cm-electric-sparklers', sku: 'SPK-002', price: 80, stockQuantity: 300, categoryId: categories[0].id },
    { name: '30cm Giant Sparklers (Box of 3)', slug: '30cm-giant-sparklers', sku: 'SPK-003', price: 120, stockQuantity: 200, categoryId: categories[0].id },
    // Aerial Shots
    { name: 'Sky Shot 7 in 1', slug: 'sky-shot-7-in-1', sku: 'AER-001', price: 850, stockQuantity: 100, categoryId: categories[1].id, isFeatured: true },
    { name: 'Multi Color Aerial 12 Shots', slug: 'multicolor-aerial-12', sku: 'AER-002', price: 1200, stockQuantity: 80, categoryId: categories[1].id, isFeatured: true },
    { name: 'Golden Rain Aerial 5 Shots', slug: 'golden-rain-aerial', sku: 'AER-003', price: 650, stockQuantity: 120, categoryId: categories[1].id },
    // Ground Spinners
    { name: 'Ground Chakra Supreme', slug: 'ground-chakra-supreme', sku: 'GRD-001', price: 320, stockQuantity: 400, categoryId: categories[2].id, isFeatured: true },
    { name: 'Whistling Spinner (Pack of 5)', slug: 'whistling-spinner-5', sku: 'GRD-002', price: 180, stockQuantity: 350, categoryId: categories[2].id },
    { name: 'Color Changing Chakra', slug: 'color-changing-chakra', sku: 'GRD-003', price: 250, stockQuantity: 250, categoryId: categories[2].id },
    // Flower Pots
    { name: 'Flower Pot Supreme', slug: 'flower-pot-supreme', sku: 'FLW-001', price: 280, stockQuantity: 300, categoryId: categories[3].id, isFeatured: true },
    { name: 'Deluxe Flower Pot (Big)', slug: 'deluxe-flower-pot-big', sku: 'FLW-002', price: 450, stockQuantity: 200, categoryId: categories[3].id },
    { name: 'Mini Flower Pot (Pack of 10)', slug: 'mini-flower-pot-10', sku: 'FLW-003', price: 150, stockQuantity: 600, categoryId: categories[3].id },
    // Gift Boxes
    { name: 'Sparkle Deluxe Gift Box', slug: 'sparkle-deluxe-gift-box', sku: 'GFT-001', price: 2500, stockQuantity: 50, categoryId: categories[4].id, isFeatured: true },
    { name: 'Family Fun Gift Box', slug: 'family-fun-gift-box', sku: 'GFT-002', price: 1800, stockQuantity: 75, categoryId: categories[4].id },
    { name: 'Premium Celebration Pack', slug: 'premium-celebration-pack', sku: 'GFT-003', price: 5000, stockQuantity: 30, categoryId: categories[4].id, isFeatured: true },
    // Fancy Crackers
    { name: 'Rainbow Fountain', slug: 'rainbow-fountain', sku: 'FNC-001', price: 350, stockQuantity: 200, categoryId: categories[5].id },
    { name: 'Dancing Butterfly (Pack of 5)', slug: 'dancing-butterfly-5', sku: 'FNC-002', price: 200, stockQuantity: 300, categoryId: categories[5].id },
    { name: 'Crackling Stars', slug: 'crackling-stars', sku: 'FNC-003', price: 180, stockQuantity: 400, categoryId: categories[5].id },
    // Bombs & Sounds
    { name: 'Classic Atom Bomb (Pack of 10)', slug: 'classic-atom-bomb-10', sku: 'BMB-001', price: 100, stockQuantity: 1000, categoryId: categories[6].id },
    { name: 'Hydro Bomb (Pack of 5)', slug: 'hydro-bomb-5', sku: 'BMB-002', price: 150, stockQuantity: 800, categoryId: categories[6].id },
    { name: 'Thunder King Bomb', slug: 'thunder-king-bomb', sku: 'BMB-003', price: 250, stockQuantity: 5, categoryId: categories[6].id, lowStockThreshold: 10 },
  ];

  await productRepo.save(
    productData.map((p) => ({
      ...p,
      lowStockThreshold: p.lowStockThreshold ?? 10,
      isActive: true,
      isFeatured: p.isFeatured ?? false,
    })),
  );
  console.log('✅ Products seeded (21 products across 7 categories)');

  // =================== SITE SETTINGS ===================
  await settingsRepo.save([
    { key: 'store_name', value: 'ATM Crackers' },
    { key: 'store_phone', value: '+91 98765 43210' },
    { key: 'store_email', value: 'info@atmcrackers.com' },
    { key: 'store_address', value: 'Sivakasi, Tamil Nadu, India' },
    { key: 'global_discount_percent', value: 0 },
    { key: 'tax_percent', value: 18 },
    { key: 'min_order_value', value: 500 },
    { key: 'shipping_charge', value: 0 },
    { key: 'free_shipping_above', value: 2000 },
  ]);
  console.log('✅ Site settings seeded');

  await dataSource.destroy();
  console.log('🎉 Seed complete!');
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
