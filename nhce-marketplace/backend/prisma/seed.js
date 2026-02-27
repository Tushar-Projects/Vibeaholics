// prisma/seed.js
// Phase 1 — Seed Script
// Run with: npm run db:seed
// Requires: DATABASE_URL set in .env and `npx prisma migrate dev` already run.

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// ─── Constants ────────────────────────────────────────────────────────────────
const DEPARTMENTS = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'MBA', 'MCA'];

const MOCK_USERS = [
    { name: 'Arjun Sharma', email: 'arjun@nhce.edu', password: 'Test@1234', dept: 'CSE', phone: '+919876543210', isVerified: true },
    { name: 'Priya Nair', email: 'priya@nhce.edu', password: 'Test@1234', dept: 'ISE', phone: '+919876543211', isVerified: true },
    { name: 'Rohan Mehta', email: 'rohan@nhce.edu', password: 'Test@1234', dept: 'ECE', phone: '+919876543212', isVerified: false },
    { name: 'Sneha Reddy', email: 'sneha@nhce.edu', password: 'Test@1234', dept: 'ME', phone: '+919876543213', isVerified: true },
    { name: 'Kiran Patil', email: 'kiran@nhce.edu', password: 'Test@1234', dept: 'CIVIL', phone: '+919876543214', isVerified: true },
    { name: 'Divya Menon', email: 'divya@nhce.edu', password: 'Test@1234', dept: 'CSE', phone: '+919876543215', isVerified: false },
    { name: 'Abhishek Kumar', email: 'abhishek@nhce.edu', password: 'Test@1234', dept: 'MBA', phone: '+919876543216', isVerified: true },
];

const MOCK_PRODUCTS = (users) => [
    {
        title: 'Engineering Drawing Kit',
        description: 'Complete drawing kit with drafter, compass, and scale. Lightly used. Perfect for first-years.',
        price: 450,
        images: ['https://images.unsplash.com/photo-1619463071669-8f44187f297e?w=400'],
        dept: 'CIVIL',
        condition: 'Good',
        sellerId: users.find(u => u.dept === 'CIVIL').id,
        viewCount: 87,
        trendScore: 72.0,
    },
    {
        title: 'Texas Instruments TI-84 Plus',
        description: 'Graphing calculator. Works perfectly, just upgrading. Ideal for ME and ECE students.',
        price: 1800,
        images: ['https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400'],
        dept: 'ME',
        condition: 'Good',
        sellerId: users.find(u => u.dept === 'ME').id,
        viewCount: 134,
        trendScore: 95.2,
    },
    {
        title: 'DBMS Textbook (Ramakrishnan)',
        description: 'Database Management Systems by Ramakrishnan & Gehrke. 3rd edition. No highlights.',
        price: 300,
        images: ['https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400'],
        dept: 'CSE',
        condition: 'Good',
        sellerId: users.find(u => u.dept === 'CSE' && u.isVerified).id,
        viewCount: 210,
        trendScore: 120.4,
    },
    {
        title: 'Arduino UNO Starter Kit',
        description: 'Complete kit with sensors, breadboard, LEDs, and project booklet. Never opened.',
        price: 750,
        images: ['https://images.unsplash.com/photo-1608564697071-ddf911d81370?w=400'],
        dept: 'ECE',
        condition: 'New',
        sellerId: users.find(u => u.dept === 'ECE').id,
        viewCount: 56,
        trendScore: 48.0,
    },
    {
        title: 'Noise Cancelling Headphones (Sony WH-1000XM3)',
        description: 'Used for 6 months, excellent condition. Great for coding sessions.',
        price: 8500,
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'],
        dept: 'CSE',
        condition: 'Good',
        sellerId: users.find(u => u.dept === 'ISE').id,
        viewCount: 312,
        trendScore: 188.0,
    },
    {
        title: 'Lab Coat (L Size)',
        description: 'Standard white lab coat. Worn only twice. Required for Chemistry and Bio labs.',
        price: 200,
        images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400'],
        dept: 'ISE',
        condition: 'Good',
        sellerId: users.find(u => u.dept === 'ISE').id,
        viewCount: 29,
        trendScore: 22.0,
    },
    {
        title: 'MBA Case Study Bundle (12 HBS Cases)',
        description: 'Harvard Business School printed case studies. Includes McKinsey Frameworks cheatsheet.',
        price: 600,
        images: ['https://images.unsplash.com/photo-1532619187608-e5375cab36aa?w=400'],
        dept: 'MBA',
        condition: 'Fair',
        sellerId: users.find(u => u.dept === 'MBA').id,
        viewCount: 45,
        trendScore: 38.0,
    },
    {
        title: 'Mechanical Keyboard (Keychron K2)',
        description: 'Brown switches, wireless. Perfect companion for coding. 3 months old.',
        price: 5500,
        images: ['https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400'],
        dept: 'CSE',
        condition: 'Good',
        sellerId: users.find(u => u.dept === 'CSE' && u.isVerified).id,
        viewCount: 267,
        trendScore: 155.8,
    },
];

// ─── Main Seed Function ───────────────────────────────────────────────────────
async function main() {
    console.log('🌱 Starting seed...');

    // Clear existing data (order matters due to foreign keys)
    await prisma.message.deleteMany();
    await prisma.review.deleteMany();
    await prisma.groupBuyMember.deleteMany();
    await prisma.groupBuy.deleteMany();
    await prisma.bid.deleteMany();
    await prisma.auction.deleteMany();
    await prisma.product.deleteMany();
    await prisma.user.deleteMany();
    console.log('🗑️  Cleared existing data');

    // ── 1. Create Users ─────────────────────────────────────────────────────────
    const createdUsers = [];
    for (const u of MOCK_USERS) {
        const hashed = await bcrypt.hash(u.password, 12);
        const user = await prisma.user.create({
            data: { name: u.name, email: u.email, password: hashed, dept: u.dept, phone: u.phone, isVerified: u.isVerified },
        });
        createdUsers.push(user);
    }
    console.log(`👤 Created ${createdUsers.length} users`);

    // ── 2. Create Products ──────────────────────────────────────────────────────
    const createdProducts = [];
    for (const p of MOCK_PRODUCTS(createdUsers)) {
        const product = await prisma.product.create({ data: p });
        createdProducts.push(product);
    }
    console.log(`📦 Created ${createdProducts.length} products`);

    // ── 3. Create 2 Active Auctions ─────────────────────────────────────────────
    const auctionProduct1 = createdProducts.find(p => p.title.includes('Headphones'));
    const auctionProduct2 = createdProducts.find(p => p.title.includes('Keyboard'));

    const auction1 = await prisma.auction.create({
        data: {
            productId: auctionProduct1.id,
            startPrice: 6000,
            currentBid: 7200,
            endsAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // Ends in 2 hours
            isActive: true,
        },
    });

    const auction2 = await prisma.auction.create({
        data: {
            productId: auctionProduct2.id,
            startPrice: 4500,
            currentBid: 5000,
            endsAt: new Date(Date.now() + 4 * 60 * 60 * 1000), // Ends in 4 hours
            isActive: true,
        },
    });
    console.log(`🔨 Created 2 active auctions`);

    // ── 4. Seed some bids on auction1 ───────────────────────────────────────────
    const bidders = createdUsers.filter(u => u.dept !== 'CIVIL'); // exclude seller
    await prisma.bid.createMany({
        data: [
            { auctionId: auction1.id, userId: bidders[0].id, amount: 6500 },
            { auctionId: auction1.id, userId: bidders[1].id, amount: 6800 },
            { auctionId: auction1.id, userId: bidders[2].id, amount: 7200 },
        ],
    });
    console.log(`💰 Created 3 sample bids`);

    // ── 5. Create 2 Group Buys ───────────────────────────────────────────────────
    const gbProduct1 = createdProducts.find(p => p.title.includes('Arduino'));
    const gbProduct2 = createdProducts.find(p => p.title.includes('DBMS'));

    const gb1 = await prisma.groupBuy.create({
        data: { productId: gbProduct1.id, threshold: 5, discount: 20.0 },
    });

    const gb2 = await prisma.groupBuy.create({
        data: { productId: gbProduct2.id, threshold: 3, discount: 15.0, isUnlocked: true },
    });

    // Add some members to gb1
    await prisma.groupBuyMember.createMany({
        data: [
            { groupBuyId: gb1.id, userId: createdUsers[0].id },
            { groupBuyId: gb1.id, userId: createdUsers[1].id },
            // Already-unlocked gb2 members
            { groupBuyId: gb2.id, userId: createdUsers[2].id },
            { groupBuyId: gb2.id, userId: createdUsers[3].id },
            { groupBuyId: gb2.id, userId: createdUsers[4].id },
        ],
    });
    console.log(`👥 Created 2 group buys with members`);

    // ── 6. Seed Reviews (verified users only) ───────────────────────────────────
    const reviewTarget = createdProducts.find(p => p.title.includes('TI-84'));
    const verifiedUsers = createdUsers.filter(u => u.isVerified);

    await prisma.review.createMany({
        data: [
            { productId: reviewTarget.id, userId: verifiedUsers[0].id, rating: 5, comment: 'Perfect condition! Exactly as described. Fast pickup.' },
            { productId: reviewTarget.id, userId: verifiedUsers[1].id, rating: 4, comment: 'Good deal for the price. Minor scratches but works flawlessly.' },
        ],
    });
    console.log(`⭐ Created 2 sample reviews`);

    // ── 7. Seed Chat Messages ────────────────────────────────────────────────────
    const chatProduct = createdProducts.find(p => p.title.includes('Headphones'));
    await prisma.message.createMany({
        data: [
            { productId: chatProduct.id, userId: createdUsers[0].id, text: 'Is pickup from college campus possible?' },
            { productId: chatProduct.id, userId: chatProduct.sellerId, text: 'Yes! I can meet at the CSE block anytime between 12-2 PM.' },
            { productId: chatProduct.id, userId: createdUsers[1].id, text: 'Does it come with the original cable and case?' },
            { productId: chatProduct.id, userId: chatProduct.sellerId, text: 'Yes, all accessories included!' },
        ],
    });
    console.log(`💬 Created 4 sample chat messages`);

    console.log('\n✅ Seed complete! Summary:');
    console.log(`   Users: ${createdUsers.length} (${createdUsers.filter(u => u.isVerified).length} verified)`);
    console.log(`   Products: ${createdProducts.length} across ${DEPARTMENTS.length} departments`);
    console.log(`   Auctions: 2 active`);
    console.log(`   Group Buys: 2 (1 active, 1 unlocked)`);
    console.log(`   Reviews: 2 | Messages: 4`);
    console.log('\n📧 Test login credentials:');
    console.log('   arjun@nhce.edu / Test@1234  (CSE, verified)');
    console.log('   priya@nhce.edu / Test@1234  (ISE, verified)');
    console.log('   rohan@nhce.edu / Test@1234  (ECE, NOT verified)');
}

main()
    .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
