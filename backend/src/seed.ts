import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import { Category } from './models/Category';
import { Product } from './models/Product';
import { Blog } from './models/Blog';
import { Coupon } from './models/Coupon';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Blog.deleteMany({});
    await Coupon.deleteMany({});

    console.log('Old database collections cleared.');

    // Seed Categories
    const categoriesData = [
      { name: 'Coffee', slug: 'coffee', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600' },
      { name: 'Tea & Warmers', slug: 'tea-warmers', image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600' },
      { name: 'Desserts', slug: 'desserts', image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=600' },
      { name: 'Sandwiches', slug: 'sandwiches', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&q=80&w=600' },
      { name: 'Pizzas', slug: 'pizzas', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600' },
      { name: 'Burgers', slug: 'burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600' },
      { name: 'Pastries', slug: 'pastries', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600' }
    ];

    const insertedCategories = await Category.insertMany(categoriesData);
    console.log('Categories seeded.');

    // Map categories for referencing
    const catMap = insertedCategories.reduce((acc, cat) => {
      acc[cat.slug] = cat._id;
      return acc;
    }, {} as Record<string, mongoose.Types.ObjectId>);

    // Define standard custom options
    const drinkCustomizations = {
      sizes: [
        { name: 'Small', priceAdjustment: -0.5 },
        { name: 'Medium', priceAdjustment: 0 },
        { name: 'Large', priceAdjustment: 0.75 }
      ],
      sweeteners: [
        { name: 'None', priceAdjustment: 0 },
        { name: 'Regular', priceAdjustment: 0 },
        { name: 'Extra', priceAdjustment: 0 },
        { name: 'Honey', priceAdjustment: 0.25 },
        { name: 'Stevia', priceAdjustment: 0.25 }
      ],
      milkTypes: [
        { name: 'Whole Milk', priceAdjustment: 0 },
        { name: 'Skim Milk', priceAdjustment: 0 },
        { name: 'Oat Milk', priceAdjustment: 0.5 },
        { name: 'Almond Milk', priceAdjustment: 0.5 },
        { name: 'Soy Milk', priceAdjustment: 0.4 }
      ],
      extras: [
        { name: 'None', priceAdjustment: 0 },
        { name: 'Extra Shot Espresso', priceAdjustment: 0.8 },
        { name: 'Whipped Cream', priceAdjustment: 0.5 },
        { name: 'Caramel Drizzle', priceAdjustment: 0.4 },
        { name: 'Vanilla Syrup', priceAdjustment: 0.4 }
      ]
    };

    const foodCustomizations = {
      sizes: [
        { name: 'Medium', priceAdjustment: 0 },
        { name: 'Large', priceAdjustment: 1.5 }
      ],
      sweeteners: [{ name: 'None', priceAdjustment: 0 }],
      milkTypes: [{ name: 'None', priceAdjustment: 0 }],
      extras: [
        { name: 'None', priceAdjustment: 0 },
        { name: 'Extra Cheese', priceAdjustment: 0.75 },
        { name: 'Add Avocado', priceAdjustment: 1.25 }
      ]
    };

    // Seed Products
    const productsData = [
      // Coffee
      {
        name: 'Espresso',
        description: 'Rich, intense, and complex with a golden cream layers. The perfect foundation for any coffee journey.',
        price: 3.25,
        category: catMap['coffee'],
        images: ['https://images.unsplash.com/photo-1510705314090-a436be661b69?auto=format&fit=crop&q=80&w=600'],
        rating: 4.8,
        calories: 5,
        prepTime: 3,
        isVeg: true,
        availability: true,
        customizationOptions: drinkCustomizations,
        ingredients: ['100% Arabica Espresso Beans', 'Filtered Water'],
        nutrition: { fat: 0, protein: 0.2, carbs: 0.9 }
      },
      {
        name: 'Caffe Latte',
        description: 'A balance of rich espresso and steamed milk topped with a light layer of velvety milk foam.',
        price: 4.5,
        category: catMap['coffee'],
        images: ['https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600'],
        rating: 4.7,
        calories: 190,
        prepTime: 4,
        isVeg: true,
        availability: true,
        customizationOptions: drinkCustomizations,
        ingredients: ['Espresso', 'Steamed Milk', 'Milk Foam'],
        nutrition: { fat: 7, protein: 12, carbs: 19 }
      },
      {
        name: 'Cappuccino',
        description: 'Dark, rich espresso lying under a smoothed and stretched thick layer of steam milk foam.',
        price: 4.5,
        category: catMap['coffee'],
        images: ['https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&q=80&w=600'],
        rating: 4.9,
        calories: 120,
        prepTime: 4,
        isVeg: true,
        availability: true,
        customizationOptions: drinkCustomizations,
        ingredients: ['Espresso', 'Steamed Milk', 'Thick Foam Layer'],
        nutrition: { fat: 4, protein: 8, carbs: 12 }
      },
      {
        name: 'Cold Coffee Brew',
        description: 'Slow-steeped in cool water for 20 hours for a super-smooth, full-bodied, slightly sweet flavor profile.',
        price: 4.95,
        category: catMap['coffee'],
        images: ['https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=600'],
        rating: 4.8,
        calories: 5,
        prepTime: 2,
        isVeg: true,
        availability: true,
        customizationOptions: drinkCustomizations,
        ingredients: ['Brewed Cold Coffee Blend', 'Ice'],
        nutrition: { fat: 0, protein: 0.1, carbs: 0 }
      },
      {
        name: 'Caffe Mocha',
        description: 'Espresso combined with premium chocolate sauce and steamed milk, topped with sweetened whipped cream.',
        price: 4.95,
        category: catMap['coffee'],
        images: ['https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&q=80&w=600'],
        rating: 4.6,
        calories: 360,
        prepTime: 5,
        isVeg: true,
        availability: true,
        customizationOptions: drinkCustomizations,
        ingredients: ['Espresso', 'Steamed Milk', 'Premium Chocolate Mocha Sauce', 'Whipped Cream'],
        nutrition: { fat: 15, protein: 10, carbs: 44 }
      },
      {
        name: 'Americano',
        description: 'Espresso shots topped with hot water to produce a light layer of crema, presenting a rich depth.',
        price: 3.75,
        category: catMap['coffee'],
        images: ['https://images.unsplash.com/photo-1551030173-1d98509b25d5?auto=format&fit=crop&q=80&w=600'],
        rating: 4.5,
        calories: 15,
        prepTime: 3,
        isVeg: true,
        availability: true,
        customizationOptions: drinkCustomizations,
        ingredients: ['Espresso Shots', 'Hot Water'],
        nutrition: { fat: 0, protein: 0.2, carbs: 2 }
      },
      // Tea
      {
        name: 'Matcha Green Tea Latte',
        description: 'Smooth and creamy organic Uji Matcha stone-ground green tea whisked with steamed milk.',
        price: 4.95,
        category: catMap['tea-warmers'],
        images: ['https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=600'],
        rating: 4.7,
        calories: 240,
        prepTime: 4,
        isVeg: true,
        availability: true,
        customizationOptions: drinkCustomizations,
        ingredients: ['Organic Ceremonial Matcha', 'Steamed Milk', 'Cane Sugar'],
        nutrition: { fat: 6, protein: 9, carbs: 32 }
      },
      {
        name: 'Spiced Chai Latte',
        description: 'Black tea infused with cardamom, cinnamon, black pepper, star anise, ginger, and steamed milk.',
        price: 4.75,
        category: catMap['tea-warmers'],
        images: ['https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600'],
        rating: 4.8,
        calories: 220,
        prepTime: 4,
        isVeg: true,
        availability: true,
        customizationOptions: drinkCustomizations,
        ingredients: ['Brewed Chai Spiced Tea Concentrate', 'Steamed Milk'],
        nutrition: { fat: 5, protein: 8, carbs: 35 }
      },
      {
        name: 'Signature Hot Chocolate',
        description: 'Rich Belgian cocoa powder blended with milk, melted dark chocolate chips, and marshmallow toppings.',
        price: 4.25,
        category: catMap['tea-warmers'],
        images: ['https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=600'],
        rating: 4.9,
        calories: 380,
        prepTime: 4,
        isVeg: true,
        availability: true,
        customizationOptions: drinkCustomizations,
        ingredients: ['Belgian Cocoa Blend', 'Steamed Milk', 'Mini Marshmallows'],
        nutrition: { fat: 16, protein: 12, carbs: 48 }
      },
      // Desserts
      {
        name: 'Chocolate Lava Cake',
        description: 'Rich chocolate cake with a molten chocolate center, served warm with vanilla bean cream.',
        price: 5.95,
        category: catMap['desserts'],
        images: ['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=600'],
        rating: 4.95,
        calories: 420,
        prepTime: 6,
        isVeg: true,
        availability: true,
        customizationOptions: foodCustomizations,
        ingredients: ['Belgian Chocolate', 'Flour', 'Butter', 'Sugar', 'Egg Substitute'],
        nutrition: { fat: 22, protein: 6, carbs: 54 }
      },
      {
        name: 'New York Cheesecake',
        description: 'Creamy, rich cheesecake baked on a buttery graham cracker crust, topped with fresh raspberry coulis.',
        price: 6.25,
        category: catMap['desserts'],
        images: ['https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&q=80&w=600'],
        rating: 4.8,
        calories: 450,
        prepTime: 2,
        isVeg: true,
        availability: true,
        customizationOptions: foodCustomizations,
        ingredients: ['Cream Cheese', 'Graham Cracker Crust', 'Sugar', 'Raspberries'],
        nutrition: { fat: 28, protein: 7, carbs: 40 }
      },
      // Sandwiches
      {
        name: 'Avocado Toast & Sourdough',
        description: 'Fresh mashed avocado, cherry tomatoes, and microgreens seasoned with chili flakes on sourdough.',
        price: 7.95,
        category: catMap['sandwiches'],
        images: ['https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=600'],
        rating: 4.75,
        calories: 310,
        prepTime: 5,
        isVeg: true,
        availability: true,
        customizationOptions: foodCustomizations,
        ingredients: ['Sourdough Bread', 'Avocado', 'Tomatoes', 'Red Pepper Flakes'],
        nutrition: { fat: 12, protein: 8, carbs: 42 }
      },
      {
        name: 'Grilled Pesto Chicken Sandwich',
        description: 'Sliced grilled chicken breast, fresh basil pesto, mozzarella, and roasted peppers on rustic ciabatta.',
        price: 8.95,
        category: catMap['sandwiches'],
        images: ['https://images.unsplash.com/photo-1521390188846-e2a3a97453a0?auto=format&fit=crop&q=80&w=600'],
        rating: 4.7,
        calories: 520,
        prepTime: 8,
        isVeg: false,
        availability: true,
        customizationOptions: foodCustomizations,
        ingredients: ['Ciabatta Bread', 'Chicken Breast', 'Basil Pesto', 'Mozzarella Cheese'],
        nutrition: { fat: 18, protein: 32, carbs: 58 }
      },
      // Pizzas
      {
        name: 'Classic Margherita Pizza',
        description: 'House-made tomato sauce, fresh mozzarella, heirloom tomatoes, and fresh basil leaves on sourdough crust.',
        price: 11.95,
        category: catMap['pizzas'],
        images: ['https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&q=80&w=600'],
        rating: 4.9,
        calories: 780,
        prepTime: 12,
        isVeg: true,
        availability: true,
        customizationOptions: foodCustomizations,
        ingredients: ['Sourdough Pizza Crust', 'San Marzano Tomatoes', 'Fresh Mozzarella', 'Basil'],
        nutrition: { fat: 24, protein: 28, carbs: 110 }
      },
      // Burgers
      {
        name: 'Truffle Mushroom Swiss Burger',
        description: 'Char-grilled plant-based patty or beef patty topped with sautéed wild mushrooms and truffle aioli.',
        price: 9.95,
        category: catMap['burgers'],
        images: ['https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&q=80&w=600'],
        rating: 4.8,
        calories: 680,
        prepTime: 10,
        isVeg: true,
        availability: true,
        customizationOptions: foodCustomizations,
        ingredients: ['Brioche Bun', 'Plant-Based Patty', 'Wild Mushrooms', 'Swiss Cheese', 'Truffle Aioli'],
        nutrition: { fat: 34, protein: 22, carbs: 62 }
      },
      // Pastries
      {
        name: 'Butter Croissant',
        description: 'Classic French style flaky, golden pastry prepared with layers of high-quality French butter.',
        price: 3.5,
        category: catMap['pastries'],
        images: ['https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600'],
        rating: 4.9,
        calories: 270,
        prepTime: 2,
        isVeg: true,
        availability: true,
        customizationOptions: foodCustomizations,
        ingredients: ['Flour', 'Butter', 'Yeast', 'Sugar', 'Milk'],
        nutrition: { fat: 16, protein: 5, carbs: 28 }
      },
      {
        name: 'Blueberry Crumble Muffin',
        description: 'Moist and cake-like muffin bursting with fresh cultivated blueberries, finished with a brown sugar streusel.',
        price: 3.75,
        category: catMap['pastries'],
        images: ['https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&q=80&w=600'],
        rating: 4.65,
        calories: 340,
        prepTime: 1,
        isVeg: true,
        availability: true,
        customizationOptions: foodCustomizations,
        ingredients: ['Flour', 'Blueberries', 'Butter', 'Sugar', 'Cinnamon Streusel'],
        nutrition: { fat: 14, protein: 4, carbs: 50 }
      }
    ];

    await Product.insertMany(productsData);
    console.log('Products seeded.');

    // Seed Coupons
    const couponsData = [
      { code: 'HAVEN10', discountType: 'percentage', discountValue: 10, minOrderValue: 15, expiryDate: new Date('2028-12-31'), isActive: true },
      { code: 'BREW25', discountType: 'fixed', discountValue: 5, minOrderValue: 20, expiryDate: new Date('2028-12-31'), isActive: true },
      { code: 'WELCOME5', discountType: 'percentage', discountValue: 5, minOrderValue: 0, expiryDate: new Date('2028-12-31'), isActive: true }
    ];
    await Coupon.insertMany(couponsData);
    console.log('Coupons seeded.');

    // Seed Blogs
    const blogsData = [
      {
        title: 'Mastering the Art of Cold Brew at Home',
        slug: 'mastering-art-of-cold-brew',
        summary: 'Learn the secrets to brewing rich, low-acid cold brew right in your own kitchen with simple equipment.',
        content: '<p>Cold brew coffee is beloved for its smooth, mild flavor and low acidity. Brewing it is surprisingly simple—it just takes time. The key is in the ratio and the steep time. We recommend a 1:4 coffee-to-water ratio by weight for a strong concentrate, steeped for 12 to 24 hours at room temperature or in the fridge.</p><p>First, grind your beans coarsely (similar to breadcrumbs). Add the grinds to your jar or French press, pour in filtered cool water, stir gently to saturate all grinds, and cover. Once the time is up, filter out the grinds and dilute the concentrate 1:1 with water or milk before serving over ice. Experience coffee at its smoothest!</p>',
        image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=600',
        author: 'Brew Master Leo',
        tags: ['Brewing Tips', 'Cold Brew', 'DIY']
      },
      {
        title: 'The Journey of Coffee Beans: Seed to Cup',
        slug: 'journey-of-coffee-beans-seed-to-cup',
        summary: 'Trace the incredible journey of a coffee bean from high-altitude farms across the globe to your morning mug.',
        content: '<p>Every sip of coffee tells a story of travel, dedication, and precision. The journey begins with coffee trees growing on volcanic mountainsides in the bean belt. Red coffee cherries are hand-harvested by local farmers when perfectly ripe. The beans are extracted, dried, and graded before shipping globally as green coffee beans.</p><p>At Brew Haven, our master roasters roast these beans in small batches, locking in natural aromas of chocolate, citrus, or nuts. Finally, our professional baristas grind and extract the perfect shot for you. It takes a community to deliver a premium coffee experience.</p>',
        image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&q=80&w=600',
        author: 'Founder Chloe',
        tags: ['Education', 'Coffee Origin', 'Sourcing']
      },
      {
        title: 'Decoding Milk Options for Your Latte',
        slug: 'decoding-milk-options-latte',
        summary: 'Oat, Almond, Soy, or Dairy? We compare the creaminess, froth-ability, and flavor notes of each option.',
        content: '<p>Selecting the right milk is crucial to craft the perfect latte. Traditional whole dairy milk provides rich fats that pair beautifully with espresso acidity and froth into microfoam effortlessly. But plant-based alternatives are challenging the crown.</p><p>Oat milk is the heavy favorite due to its neutral flavor and exceptional creaminess that matches dairy. Almond milk adds a pleasant nuttiness but is lighter, whereas Soy milk yields stable protein foam and mild sweetness. Ask our barista to recommend the best fit for your bean selection next time!</p>',
        image: 'https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&q=80&w=600',
        author: 'Barista Sam',
        tags: ['Milk Alternatives', 'Latte Art', 'Review']
      }
    ];
    await Blog.insertMany(blogsData);
    console.log('Blogs seeded.');

    console.log('Database successfully seeded with Brew Haven Cafe assets.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
