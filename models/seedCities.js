// seedCities.js
const mongoose = require('mongoose');
const City = require('../models/City');
require('dotenv').config(); // Load environment variables

// Connect to MongoDB directly
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

const citiesData = [
  {
    "name": "Paris",
    "description": "The capital of France, known as the 'City of Light'. Famous for the Eiffel Tower, Louvre Museum, Notre-Dame Cathedral, and its romantic atmosphere along the Seine River. Paris is a global center for art, fashion, gastronomy, and culture.",
    "coverImage": "https://images.unsplash.com/photo-1502602898536-47ad22581b52",
    "location": {
      "type": "Point",
      "coordinates": [2.3522, 48.8566]
    },
    "addedBy": new mongoose.Types.ObjectId() // Add a dummy user ID
  },
  {
    "name": "Tokyo",
    "description": "Japan's bustling capital, blending ultramodern and traditional elements. From neon-lit skyscrapers to historic temples, Tokyo offers incredible cuisine, cutting-edge technology, and rich cultural experiences. Home to Shibuya Crossing and the Imperial Palace.",
    "coverImage": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf",
    "location": {
      "type": "Point",
      "coordinates": [139.6917, 35.6895]
    },
    "addedBy": new mongoose.Types.ObjectId()
  },
  {
    "name": "New York City",
    "description": "The most populous city in the United States, known as 'The Big Apple'. Features iconic landmarks like Times Square, Central Park, Statue of Liberty, and Broadway. A global hub for finance, commerce, art, and entertainment.",
    "coverImage": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9",
    "location": {
      "type": "Point",
      "coordinates": [-74.0060, 40.7128]
    },
    "addedBy": new mongoose.Types.ObjectId()
  },
  {
    "name": "London",
    "description": "The capital of England and the United Kingdom, spanning over 2,000 years of history. Famous for Buckingham Palace, the Tower of London, Big Ben, and the British Museum. A global financial center with diverse cultural attractions.",
    "coverImage": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad",
    "location": {
      "type": "Point",
      "coordinates": [-0.1278, 51.5074]
    },
    "addedBy": new mongoose.Types.ObjectId()
  },
  {
    "name": "Rome",
    "description": "The capital city of Italy, known as the 'Eternal City'. Home to ancient ruins like the Colosseum and Roman Forum, Vatican City with St. Peter's Basilica, and incredible Renaissance art and architecture throughout the city.",
    "coverImage": "https://images.unsplash.com/photo-1552832230-c0197047e8be",
    "location": {
      "type": "Point",
      "coordinates": [12.4964, 41.9028]
    },
    "addedBy": new mongoose.Types.ObjectId()
  },
  {
    "name": "Dubai",
    "description": "A city and emirate in the United Arab Emirates known for luxury shopping, ultramodern architecture, and a lively nightlife scene. Features the Burj Khalifa (world's tallest building), Palm Jumeirah, and extravagant shopping malls.",
    "coverImage": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c",
    "location": {
      "type": "Point",
      "coordinates": [55.2708, 25.2048]
    },
    "addedBy": new mongoose.Types.ObjectId()
  },
  {
    "name": "Sydney",
    "description": "Australia's largest city, famous for its stunning harbor featuring the Sydney Opera House and Sydney Harbour Bridge. Beautiful beaches like Bondi and Coogee, excellent dining scene, and vibrant cultural institutions.",
    "coverImage": "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9",
    "location": {
      "type": "Point",
      "coordinates": [151.2093, -33.8688]
    },
    "addedBy": new mongoose.Types.ObjectId()
  },
  {
    "name": "Barcelona",
    "description": "The cosmopolitan capital of Spain's Catalonia region, known for its art and architecture. Features Antoni Gaudí's fantastical Sagrada Família church, Gothic Quarter, La Rambla promenade, and beautiful Mediterranean beaches.",
    "coverImage": "https://images.unsplash.com/photo-1583422409516-2895a77efded",
    "location": {
      "type": "Point",
      "coordinates": [2.1734, 41.3851]
    },
    "addedBy": new mongoose.Types.ObjectId()
  },
  {
    "name": "Kyoto",
    "description": "Japan's former capital, known for its numerous classical Buddhist temples, gardens, imperial palaces, and traditional wooden houses. Famous for its cherry blossoms, traditional tea ceremonies, and well-preserved historic districts.",
    "coverImage": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e",
    "location": {
      "type": "Point",
      "coordinates": [135.7681, 35.0116]
    },
    "addedBy": new mongoose.Types.ObjectId()
  },
  {
    "name": "Cape Town",
    "description": "A port city on South Africa's southwest coast, known for its natural harbor and landmarks like Table Mountain and Cape Point. Features beautiful beaches, vineyards, and diverse cultural heritage at the meeting point of two oceans.",
    "coverImage": "https://images.unsplash.com/photo-1482849297070-f4fae2173efe",
    "location": {
      "type": "Point",
      "coordinates": [18.4241, -33.9249]
    },
    "addedBy": new mongoose.Types.ObjectId()
  }
];

const seedCities = async () => {
  try {
    await connectDB();
    
    // Clear existing cities
    await City.deleteMany({});
    console.log('Cleared existing cities');
    
    // Insert new cities
    const result = await City.insertMany(citiesData);
    console.log(`Successfully seeded ${result.length} cities`);
    
    // Display the created cities
    result.forEach(city => {
      console.log(`- ${city.name}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding cities:', error);
    process.exit(1);
  }
};

seedCities();