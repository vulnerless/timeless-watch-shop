const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static('public'));

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', paymentRoutes);

const PORT = process.env.PORT || 5005;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongodb:27017/ecommerce';

const Product = require('./models/Product');

async function seedDatabase() {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      const sampleWatches = [
        {
          name: "Classic Aviator",
          description: "A timeless aviator watch with a genuine leather strap.",
          price: 250,
          imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=500&q=80",
          category: "Watches",
          stockCount: 15
        },
        {
          name: "Sport Diver",
          description: "Water-resistant up to 200m, perfect for diving enthusiasts.",
          price: 320,
          imageUrl: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=500&q=80",
          category: "Watches",
          stockCount: 10
        },
        {
          name: "Luxury Gold",
          description: "18k gold plated luxury watch to elevate your style.",
          price: 850,
          imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80",
          category: "Watches",
          stockCount: 5
        }
      ];
      await Product.insertMany(sampleWatches);
      console.log('Database seeded with sample watches.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

mongoose.connect(MONGO_URI)
.then(async () => {
  console.log('Connected to MongoDB');
  await seedDatabase();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})
.catch((err) => {
  console.error('Failed to connect to MongoDB', err);
});
