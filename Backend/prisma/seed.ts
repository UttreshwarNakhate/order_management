import bcrypt from 'bcrypt'
import { prisma, disconnectPrisma } from '../src/database/prisma.js'

const SALT_ROUNDS = 12

const MENU_ITEMS = [
  { name: 'Margherita Pizza', description: 'San Marzano tomato, fresh mozzarella, basil, wood-fired crust.', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80', price: 14.5, category: 'Pizza', available: true },
  { name: 'Pepperoni Pizza', description: 'Double pepperoni, mozzarella, tomato sauce, oregano.', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&q=80', price: 16.0, category: 'Pizza', available: true },
  { name: 'BBQ Chicken Pizza', description: 'Grilled chicken, red onion, smoked BBQ sauce, mozzarella.', image: 'https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=600&q=80', price: 15.5, category: 'Pizza', available: true },
  { name: 'Classic Smash Burger', description: 'Two smashed beef patties, cheddar, pickles, house sauce.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', price: 12.0, category: 'Burgers', available: true },
  { name: 'Smoky BBQ Burger', description: 'Beef patty, smoked bacon, cheddar, crispy onions, BBQ glaze.', image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=600&q=80', price: 13.5, category: 'Burgers', available: true },
  { name: 'Veggie Black Bean Burger', description: 'House-made black bean patty, avocado, chipotle mayo.', image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=600&q=80', price: 11.5, category: 'Burgers', available: true },
  { name: 'Chicken Caesar Salad', description: 'Grilled chicken, romaine, parmesan, croutons, house dressing.', image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=600&q=80', price: 11.0, category: 'Salads', available: true },
  { name: 'Greek Salad', description: 'Cucumber, tomato, olives, feta, red onion, oregano vinaigrette.', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&q=80', price: 10.5, category: 'Salads', available: true },
  { name: 'Pad Thai', description: 'Rice noodles, tamarind sauce, egg, peanuts, bean sprouts.', image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=600&q=80', price: 13.0, category: 'Asian', available: true },
  { name: 'Chicken Teriyaki Bowl', description: 'Grilled chicken, steamed rice, teriyaki glaze, sesame seeds.', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80', price: 13.5, category: 'Asian', available: true },
  { name: 'California Roll (8pc)', description: 'Crab, avocado, cucumber, sesame, nori.', image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600&q=80', price: 9.5, category: 'Asian', available: true },
  { name: 'Beef Tacos (3pc)', description: 'Seasoned beef, pico de gallo, cotija, cilantro-lime crema.', image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=600&q=80', price: 10.5, category: 'Mexican', available: true },
  { name: 'Chicken Burrito', description: 'Grilled chicken, rice, black beans, cheese, chipotle sauce.', image: 'https://images.unsplash.com/photo-1584208632869-05fa2b2a5934?w=600&q=80', price: 11.5, category: 'Mexican', available: true },
  { name: 'Loaded Fries', description: 'Crispy fries, melted cheddar, bacon bits, scallion, ranch.', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80', price: 8.5, category: 'Sides', available: true },
  { name: 'Garlic Bread', description: 'Toasted baguette, garlic herb butter, parmesan.', image: 'https://images.unsplash.com/photo-1573140401552-3fab0b24427f?w=600&q=80', price: 5.5, category: 'Sides', available: true },
  { name: 'Chocolate Brownie', description: 'Warm fudge brownie, vanilla ice cream, chocolate drizzle.', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&q=80', price: 6.5, category: 'Desserts', available: true },
  { name: 'New York Cheesecake', description: 'Classic baked cheesecake, berry compote.', image: 'https://images.unsplash.com/photo-1524351199678-941a58a3df50?w=600&q=80', price: 7.0, category: 'Desserts', available: true },
  { name: 'Chocolate Milkshake', description: 'Hand-spun vanilla ice cream, cocoa, whipped cream.', image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=600&q=80', price: 6.5, category: 'Drinks', available: false },
  { name: 'Iced Lemonade', description: 'Fresh-squeezed lemonade over ice, mint garnish.', image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600&q=80', price: 4.5, category: 'Drinks', available: true },
]

async function main() {
  console.log('Seeding database...')

  // Wiped in FK-safe order so re-running this script is idempotent.
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.refreshToken.deleteMany()
  await prisma.menu.deleteMany()
  await prisma.user.deleteMany()

  const [adminPasswordHash, demoPasswordHash] = await Promise.all([
    bcrypt.hash('Admin@123', SALT_ROUNDS),
    bcrypt.hash('Demo@123', SALT_ROUNDS),
  ])

  await prisma.user.create({
    data: {
      name: 'Alex Admin',
      email: 'admin@fooddelivery.com',
      password: adminPasswordHash,
      role: 'ADMIN',
    },
  })

  await prisma.user.create({
    data: {
      name: 'Jordan Lee',
      email: 'demo@fooddelivery.com',
      password: demoPasswordHash,
      role: 'USER',
    },
  })

  await prisma.menu.createMany({ data: MENU_ITEMS })

  console.log(`Seeded 2 users and ${MENU_ITEMS.length} menu items.`)
}

main()
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await disconnectPrisma()
  })
