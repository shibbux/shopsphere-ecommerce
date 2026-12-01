// Seed catalogue — realistic products across 4 categories. Prices in ₹.
const products = [
  {
    name: 'Aurora Wireless Noise-Cancelling Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
    brand: 'Aurora',
    category: 'Electronics',
    description:
      'Over-ear Bluetooth headphones with active noise cancellation, 40-hour battery life, plush memory-foam earcups and a built-in microphone for calls.',
    price: 4999,
    countInStock: 25,
  },
  {
    name: 'Pulse Smart Watch Series 5',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    brand: 'Pulse',
    category: 'Electronics',
    description:
      'AMOLED display smartwatch with heart-rate, SpO2 and sleep tracking, 100+ sport modes, Bluetooth calling and 10-day battery backup.',
    price: 7999,
    countInStock: 40,
  },
  {
    name: 'Nebula 4K Action Camera',
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800',
    brand: 'Nebula',
    category: 'Electronics',
    description:
      'Pocket-sized 4K/60fps action camera with electronic image stabilisation, waterproof housing up to 10m and dual screens for vlogging.',
    price: 12499,
    countInStock: 15,
  },
  {
    name: 'Volt 65W GaN Fast Charger',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800',
    brand: 'Volt',
    category: 'Electronics',
    description:
      'Compact 65W GaN charger with two USB-C ports and one USB-A port. Charges a laptop, phone and tablet simultaneously with intelligent power split.',
    price: 1499,
    countInStock: 120,
  },
  {
    name: 'StrideFlex Running Shoes',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
    brand: 'StrideFlex',
    category: 'Fashion',
    description:
      'Lightweight breathable-knit running shoes with responsive foam cushioning, reflective trims and a high-grip rubber outsole for daily training.',
    price: 2999,
    countInStock: 60,
  },
  {
    name: 'Milano Leather Weekender Bag',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
    brand: 'Milano',
    category: 'Fashion',
    description:
      'Full-grain leather weekender with a padded laptop sleeve, detachable shoulder strap and water-resistant lining. Cabin-size approved.',
    price: 6499,
    countInStock: 18,
  },
  {
    name: 'Classic Cotton Oxford Shirt',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800',
    brand: 'Northloom',
    category: 'Fashion',
    description:
      'A wardrobe staple in breathable combed cotton with a button-down collar, reinforced stitching and a tailored regular fit.',
    price: 1299,
    countInStock: 85,
  },
  {
    name: 'Terra Ceramic Dinner Set (16-Piece)',
    image: 'https://images.unsplash.com/photo-1603199506016-b9a594b593c0?w=800',
    brand: 'Terra',
    category: 'Home & Kitchen',
    description:
      'Hand-glazed stoneware dinner set for four — dinner plates, side plates, bowls and mugs. Microwave and dishwasher safe with a matte speckled finish.',
    price: 3499,
    countInStock: 30,
  },
  {
    name: 'BrewMaster Pour-Over Coffee Kit',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800',
    brand: 'BrewMaster',
    category: 'Home & Kitchen',
    description:
      'Complete pour-over kit: borosilicate glass carafe, reusable steel filter, gooseneck kettle and a bamboo stand for café-quality coffee at home.',
    price: 2199,
    countInStock: 45,
  },
  {
    name: 'LumaGlow Smart LED Desk Lamp',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800',
    brand: 'LumaGlow',
    category: 'Home & Kitchen',
    description:
      'Dimmable LED desk lamp with adjustable colour temperature (2700K–6500K), auto-brightness sensor, USB charging port and fold-flat design.',
    price: 1799,
    countInStock: 70,
  },
  {
    name: 'Atomic Habits — James Clear',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800',
    brand: 'Penguin',
    category: 'Books',
    description:
      'The bestselling guide to building good habits and breaking bad ones with tiny, practical changes backed by psychology and neuroscience.',
    price: 499,
    countInStock: 200,
  },
  {
    name: 'The Silent Patient — Alex Michaelides',
    image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=800',
    brand: 'Orion',
    category: 'Books',
    description:
      'A gripping psychological thriller about a painter who stops speaking after a shocking act of violence, and the therapist determined to unravel her silence.',
    price: 399,
    countInStock: 150,
  },
];

module.exports = products;
