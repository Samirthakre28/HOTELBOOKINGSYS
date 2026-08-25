import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Room from '../models/roomModel.js';
import Service from '../models/serviceModel.js';
import User from '../models/userModel.js';

dotenv.config();

const users = [
  {
    name: 'Grand Concierge Admin',
    email: 'admin@aurelia.com',
    password: 'Admin@123456',
    phone: '+33 4 93 00 00 01',
    role: 'admin',
  },
  {
    name: 'Vivienne Sterling',
    email: 'user@aurelia.com',
    password: 'User@123456',
    phone: '+33 6 12 34 56 78',
    role: 'user',
  },
];

const rooms = [
  {
    name: 'Deluxe Garden Sanctuary',
    roomType: 'Deluxe',
    price: 290,
    capacity: 2,
    size: '48 m²',
    view: 'Manicured Gardens & Courtyard',
    description: 'Our Deluxe Garden Sanctuary blends sophisticated elegance with natural tranquility. The room offers custom mahogany furnishings, a plush king-size bed draped in 600-thread-count Egyptian cotton linens, a spacious private terrace looking onto the tranquil Japanese garden, and a fully stocked boutique minibar. The spa-like Italian marble bathroom features a walk-in rain shower and premium organic bath products.',
    amenities: ['King Bed', 'Private Terrace', 'Rain Shower', 'Espresso Machine', '600 TC Linens', 'Boutique Minibar', 'High-speed Wi-Fi', 'Smart TV'],
    images: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80',
    ],
    status: 'available',
  },
  {
    name: 'Executive Ocean Vista Suite',
    roomType: 'Suite',
    price: 480,
    capacity: 3,
    size: '82 m²',
    view: 'Panoramic Atlantic Ocean View',
    description: "Designed for discerning travellers, the Executive Ocean Vista Suite offers expansive floor-to-ceiling windows looking out over the rolling sea. It features a separate opulent living area, a dedicated workstation for business demands, and an integrated Bose surround sound system. Soak away the day's stress in the freestanding deep-soaking bathtub before retiring to the private balcony to enjoy the ocean breeze.",
    amenities: ['King Bed & Day Bed', 'Private Ocean Balcony', 'Soaking Bathtub', 'Living Lounge Area', 'Bose Surround System', 'Workstation', 'Espresso Machine', '24/7 Butler Service'],
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507038772120-7bef736b479c?auto=format&fit=crop&w=1200&q=80',
    ],
    status: 'available',
  },
  {
    name: 'Aurelia Penthouse Oasis',
    roomType: 'Penthouse',
    price: 890,
    capacity: 4,
    size: '140 m²',
    view: '360° Panoramic Skyline & Coast',
    description: 'Elevated on the highest floor, the Aurelia Penthouse Oasis is a masterpiece of modern luxury architecture. It features two elegant master bedrooms, a private rooftop plunge pool, a private bar with a curated selection of fine wines, and custom designer furniture. Enjoy your favorite music on the state-of-the-art sound system while our private chef prepares custom delicacies in your fully equipped kitchenette.',
    amenities: ['2 King Beds', 'Private Plunge Pool', 'Rooftop Terrace', 'Curated Private Bar', 'Kitchenette', 'Walk-in Wardrobe', 'VIP Airport Transfer', '24/7 Dedicated Concierge'],
    images: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
    ],
    status: 'available',
  },
  {
    name: 'Presidential Sanctuary & Villa',
    roomType: 'Presidential',
    price: 1650,
    capacity: 6,
    size: '310 m²',
    view: 'Private Beach & Coastal Horizon',
    description: 'Indulge in absolute luxury and complete privacy. The Presidential Sanctuary is a sprawling villa featuring a private stretch of pristine white-sand beach, a heated infinity pool, a professional-grade kitchen, three lavish bedrooms with ensuite marble sanctuaries, and a private wellness/spa room. A personal butler, private chauffeur, and executive chef are at your disposal throughout your stay.',
    amenities: ['3 King Beds', 'Private Infinity Pool', 'Private Beach Access', 'Private Wellness Room', 'Chef & Driver Service', 'Grand Dining Room', 'Smart-Home Automation', 'Private Cinema Room'],
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80',
    ],
    status: 'available',
  },
];

const services = [
  {
    name: 'Aurelia La Mer Spa',
    category: 'Spa',
    price: 180,
    duration: '90 Minutes',
    description: 'Immerse yourself in serenity with signature treatments incorporating nutrient-rich sea minerals, hot stones, and essential oils. Includes access to our private steam chambers, thermal mineral baths, and rooftop relaxation deck.',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Steam Chamber', 'Thermal Baths', 'Relaxation Deck', 'Organic Oils'],
    status: 'active',
  },
  {
    name: 'Aurum Fine Dining',
    category: 'Restaurant',
    price: 150,
    duration: 'Tasting Menu / Guest',
    description: 'Savor an exquisite multi-course tasting menu crafted by our Michelin-starred culinary artisans. The menu features locally sourced, sustainable organic ingredients paired with vintage wines from our world-class cellar.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Michelin Chef', 'Sommelier Selection', 'Private Dining Booths', 'Live Soft Harp'],
    status: 'active',
  },
  {
    name: 'Elite Boardrooms',
    category: 'Conference Room',
    price: 350,
    duration: 'Half-Day Booking',
    description: 'Conduct high-profile executive board meetings in our state-of-the-art conference rooms. Features high-speed fiber connectivity, interactive ultra-HD presentation screens, premium ergonomic seating, and catered business lunches.',
    image: 'https://images.unsplash.com/photo-1517502884422-41eaacad0168?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Ultra-HD Screens', 'Ergonomic Chairs', 'Fiber Internet', 'Executive Catering'],
    status: 'active',
  },
  {
    name: 'Grand Ballroom & Events',
    category: 'Events',
    price: 2500,
    duration: 'Full-Day Booking',
    description: 'Host magnificent weddings, gala balls, or private corporate product launches in our majestic Grand Ballroom. Includes fully customizable crystal lighting configurations, a stage, state-of-the-art sound systems, and a dedicated events team.',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Crystal Chandeliers', 'Sound System', 'Dedicated Event Planner', 'Custom Decor'],
    status: 'active',
  },
  {
    name: 'VIP Airport Transfer',
    category: 'Airport Transfer',
    price: 120,
    duration: 'One-Way Transfer',
    description: 'Arrive in ultimate comfort and luxury. Our private chauffeur will meet you at the gate, handle your luggage, and escort you to the hotel in one of our elite fleet vehicles (Mercedes S-Class or Range Rover) equipped with Wi-Fi, refreshments, and climate control.',
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&q=80',
    amenities: ['Elite Mercedes/Range Rover', 'Airport Meet & Greet', 'Cold Towels & Water', 'In-car Wi-Fi'],
    status: 'active',
  },
];

const seedData = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hotel_booking';

  try {
    await mongoose.connect(mongoUri);
    console.log('[Seed] Connected to MongoDB...');

    await User.deleteMany();
    console.log('[Seed] Cleared existing users...');

    await Room.deleteMany();
    console.log('[Seed] Cleared existing rooms...');

    await Service.deleteMany();
    console.log('[Seed] Cleared existing services...');

    for (const u of users) {
      await User.create(u); // Triggers pre-save password hash hook
    }
    console.log(`[Seed] Seeded ${users.length} users (Admin & Standard User).`);

    const createdRooms = await Room.insertMany(rooms);
    console.log(`[Seed] Seeded ${createdRooms.length} rooms.`);

    const createdServices = await Service.insertMany(services);
    console.log(`[Seed] Seeded ${createdServices.length} services.`);

    console.log('[Seed] Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`[Seed Error] Failed to seed data: ${error.message}`);
    process.exit(1);
  }
};

seedData();

