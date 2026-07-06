const bcrypt = require('bcrypt');
const sequelize = require('./db');
const { User, Property } = require('./models');

// Beautiful stock images from Unsplash representing high-quality real estate properties
const sampleImages = [
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80', // House
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80', // House
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80', // Villa
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80', // Modern House
  'https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=800&q=80', // Modern Villa
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80', // Apartment
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80', // Loft Apartment
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80', // Luxury Apartment
  'https://images.unsplash.com/photo-1502005229762-fc1b2b812ca5?auto=format&fit=crop&w=800&q=80', // Cozy interior/plot
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80'  // Plot/Highrise
];

const cities = ['Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune', 'Chennai'];
const propertyTypes = ['Apartment', 'House', 'Villa', 'Plot'];

const seedData = async () => {
  try {
    const isLargeSeed = process.argv.includes('large');
    console.log('Synchronizing database models...');
    await sequelize.sync({ force: true });
    console.log('Database synced.');

    // 1. Create standard test users
    console.log('Seeding test users...');
    const hashedOwnerPassword = await bcrypt.hash('owner123', 10);
    const hashedBuyerPassword = await bcrypt.hash('buyer123', 10);

    const owner = await User.create({
      name: 'John Owner',
      email: 'owner@example.com',
      password: hashedOwnerPassword,
      role: 'owner'
    });

    const buyer = await User.create({
      name: 'Jane Buyer',
      email: 'buyer@example.com',
      password: hashedBuyerPassword,
      role: 'buyer'
    });

    console.log(`Created users: Owner ID: ${owner.id}, Buyer ID: ${buyer.id}`);

    // 2. Create curated sample properties for the frontend demonstration (approx 20 properties)
    console.log('Seeding standard real-estate listings...');
    const properties = [
      {
        title: 'Modern 3 BHK Apartment in Indiranagar',
        description: 'Luxury living in the heart of Indiranagar. This spacious 3 BHK comes with premium imported marble flooring, fully modular kitchen, automated lighting systems, and two covered car parking spaces. Located near prime cafes and shopping centers.',
        price: 18500000.00, // 1.85 Cr
        propertyType: 'Apartment',
        bedrooms: 3,
        bathrooms: 3,
        area: 1850,
        city: 'Bangalore',
        location: 'Indiranagar, Near Metro Station',
        images: [sampleImages[5], sampleImages[6]],
        ownerId: owner.id
      },
      {
        title: 'Sleek 2 BHK Smart Home',
        description: 'Cozy yet modern 2 BHK featuring voice-controlled smart home capabilities. Beautiful balcony view of the skyline. 24/7 security, high speed elevators, and club house amenities included.',
        price: 9500000.00, // 95 L
        propertyType: 'Apartment',
        bedrooms: 2,
        bathrooms: 2,
        area: 1200,
        city: 'Bangalore',
        location: 'Whitefield, ITPL Main Road',
        images: [sampleImages[7]],
        ownerId: owner.id
      },
      {
        title: '4 BHK Luxury Villa with Private Pool',
        description: 'Stunning contemporary villa with 4 king-sized bedrooms, private swimming pool, landscaped garden, private elevator, and a fully functional home theatre. Absolute privacy in a gated community.',
        price: 45000000.00, // 4.5 Cr
        propertyType: 'Villa',
        bedrooms: 4,
        bathrooms: 5,
        area: 4200,
        city: 'Bangalore',
        location: 'E-City Phase 1, Gated Enclave',
        images: [sampleImages[2], sampleImages[3]],
        ownerId: owner.id
      },
      {
        title: 'Premium Plot in Gated Community',
        description: 'Ready to construct East-facing plot in a premium community. Underground cabling, wide concrete roads, extensive plantation, and premium clubhouse access are already completed.',
        price: 12000000.00, // 1.2 Cr
        propertyType: 'Plot',
        bedrooms: 0,
        bathrooms: 0,
        area: 2400,
        city: 'Bangalore',
        location: 'Devenahalli, Near Airport Road',
        images: [sampleImages[8]],
        ownerId: owner.id
      },
      {
        title: 'Sea Facing 3 BHK Luxury Suite',
        description: 'Live by the waves! High-floor premium apartment overlooking the Arabian Sea. Cross-ventilated layout, floor-to-ceiling glass windows, luxury kitchen appliances, and private lobby entrance.',
        price: 65000000.00, // 6.5 Cr
        propertyType: 'Apartment',
        bedrooms: 3,
        bathrooms: 3,
        area: 2100,
        city: 'Mumbai',
        location: 'Worli Sea Face, Premium Tower',
        images: [sampleImages[6], sampleImages[7]],
        ownerId: owner.id
      },
      {
        title: 'Cozy 3 BHK House in Bandra',
        description: 'Beautiful independent heritage style townhouse. Restored teakwood detailing, vintage columns, private driveway, and rooftop terrace perfect for evening entertainment.',
        price: 52000000.00, // 5.2 Cr
        propertyType: 'House',
        bedrooms: 3,
        bathrooms: 3,
        area: 2600,
        city: 'Mumbai',
        location: 'Bandra West, Perry Cross Road',
        images: [sampleImages[1], sampleImages[0]],
        ownerId: owner.id
      },
      {
        title: 'Elegant 4 BHK Villa in Jubilee Hills',
        description: 'High-end residence in Hyderabad\'s most prestigious neighborhood. Features a private gym, central air conditioning, designer landscape layout, and dedicated servant quarters.',
        price: 85000000.00, // 8.5 Cr
        propertyType: 'Villa',
        bedrooms: 4,
        bathrooms: 4,
        area: 5000,
        city: 'Hyderabad',
        location: 'Jubilee Hills, Road No 36',
        images: [sampleImages[4], sampleImages[2]],
        ownerId: owner.id
      },
      {
        title: 'Affordable 1 BHK Starter Home',
        description: 'Perfect for bachelors or young couples. Brand new 1 BHK unit in a green locality. Close proximity to local train station and supermarkets.',
        price: 4500000.00, // 45 L
        propertyType: 'Apartment',
        bedrooms: 1,
        bathrooms: 1,
        area: 650,
        city: 'Pune',
        location: 'Kharadi, Near EON IT Park',
        images: [sampleImages[5]],
        ownerId: owner.id
      },
      {
        title: 'Magnificent 5 BHK Mansion',
        description: 'Sprawling estate designed by award-winning architects. Features double-height ceilings, a temperature-controlled pool, parking space for 6 cars, and state-of-the-art security setup.',
        price: 120000000.00, // 12 Cr
        propertyType: 'Villa',
        bedrooms: 5,
        bathrooms: 6,
        area: 7500,
        city: 'Delhi',
        location: 'Vasant Vihar, Diplomatic Area',
        images: [sampleImages[3], sampleImages[0]],
        ownerId: owner.id
      },
      {
        title: 'Spacious Residential Plot',
        description: 'Corner plot located inside an established residential colony. Great location for building a multi-story home. Immediate registration available.',
        price: 8000000.00, // 80 L
        propertyType: 'Plot',
        bedrooms: 0,
        bathrooms: 0,
        area: 1800,
        city: 'Chennai',
        location: 'OMR Road, Thoraipakkam',
        images: [sampleImages[8]],
        ownerId: owner.id
      }
    ];

    await Property.bulkCreate(properties);
    console.log(`Seeded ${properties.length} standard listings successfully.`);

    // 3. Optional large seed: 50,000 properties to test query scaling
    if (isLargeSeed) {
      console.log('Seeding 50,000 additional properties for scale testing... Please wait, this takes about 5 seconds.');
      
      const bulkProperties = [];
      const batchSize = 10000;
      
      for (let i = 1; i <= 50000; i++) {
        const randCity = cities[i % cities.length];
        const randType = propertyTypes[i % propertyTypes.length];
        const bedrooms = randType === 'Plot' ? 0 : (i % 4) + 1; // 1 to 4 bedrooms
        const bathrooms = bedrooms === 0 ? 0 : Math.max(1, bedrooms - (i % 2));
        const area = randType === 'Plot' ? 1200 + (i % 3) * 600 : 500 + bedrooms * 450 + (i % 5) * 100;
        
        // Price ranging from 30 L to 15 Cr
        const basePrice = randType === 'Villa' ? 25000000 : randType === 'Plot' ? 5000000 : 3500000;
        const price = basePrice + (i % 100) * 1250000;

        bulkProperties.push({
          title: `Bulk Property Listing #${i} - ${randType} in ${randCity}`,
          description: `This is a scale test listing generated automatically to evaluate database indexing and query scalability. Highly optimized for search indices. Location features high availability, security and parks.`,
          price,
          propertyType: randType,
          bedrooms,
          bathrooms,
          area,
          city: randCity,
          location: `Sector ${i % 100}, Phase ${(i % 3) + 1}`,
          images: [sampleImages[i % sampleImages.length]],
          ownerId: owner.id,
          createdAt: new Date(Date.now() - i * 1000) // stagger created times for sorting testing
        });

        // Insert in chunks of 10000 to keep memory low
        if (bulkProperties.length === batchSize) {
          await Property.bulkCreate(bulkProperties);
          console.log(`...Inserted ${i} listings`);
          bulkProperties.length = 0;
        }
      }

      if (bulkProperties.length > 0) {
        await Property.bulkCreate(bulkProperties);
      }
      console.log('Successfully completed seeding 50,000 properties!');
    }

    console.log('Seeding process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
