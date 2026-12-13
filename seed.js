require('dotenv').config({ quiet: true });
const bcrypt = require('bcryptjs');
const connect = require('./config/database');
const { User, Category, Product } = require('./models');
const { encrypt } = require('./config/crypto');
(async () => {
  if ((process.env.SEED_PASSWORD || '').length < 8) throw new Error('Set SEED_PASSWORD (8+ characters)');
  await connect();
  await Promise.all([User, Category, Product].map(m => m.deleteMany())); // wipes old data
  const passwordHash = await bcrypt.hash(process.env.SEED_PASSWORD, 12);
  await User.create([{ username: 'admin', role: 'admin', passwordHash }, { username: 'staff', passwordHash }]);
  const [school, tech] = await Category.create([{ name: 'School supplies' }, { name: 'Electronics' }]);
  const item = (name, category, quantity, price) =>
    ({ name, category, quantity, price, supplierContact: encrypt('Sample Supplier, 0900-000-0000') });
  await Product.create([item('Notebook', school, 120, 35), item('Ballpen (box)', school, 4, 96),
    item('USB flash drive', tech, 18, 250), item('HDMI cable', tech, 3, 180)]);
  console.log('Seeded.'); process.exit();
})().catch(e => { console.error(e.message); process.exit(1); });
