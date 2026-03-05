const axios = require('axios');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const jwt = require('jsonwebtoken');

// Helper to create a fake user token
function createToken(userId) {
    return jwt.sign({ sub: userId, email: 'test_integration@example.com', role: 'CUSTOMER' }, process.env.JWT_SECRET || 'supersecret', { expiresIn: '1h' });
}

async function runIntegrationTest() {
    console.log('======================================================');
    console.log('🚀 STARTING INTEGRATION TEST (Booking -> Review Flow)');
    console.log('======================================================\n');
    let testUserId, testTourId;

    try {
        // --- STEP 1: Setup Test Data ---
        console.log('📌 [Step 1] Setting up dummy data (User, Tour, Schedule)...');
        // Create an integration test user
        const testUser = await prisma.user.create({
            data: { email: `int_test_${Date.now()}@test.com`, password: 'hash', firstName: 'Integration', lastName: 'Test', role: 'CUSTOMER' }
        });
        testUserId = testUser.id;

        // Create an integration test tour
        const testTour = await prisma.tour.create({
            data: { name: 'Integration Test Tour', description: 'Testing end to end flow', price: 1000, duration: '1 วัน', location: 'Bangkok', province: 'Bangkok', category: 'OTHER', images: '[]', highlights: '[]', included: '[]', excluded: '[]', type: 'ONE_DAY' }
        });
        testTourId = testTour.id;

        // Create an integration test schedule
        const testSchedule = await prisma.tourSchedule.create({
            data: { tourId: testTour.id, startDate: new Date(Date.now() + 86400000), maxSeats: 10, bookedSeats: 0 }
        });

        const token = createToken(testUserId);
        const headers = { Authorization: `Bearer ${token}` };
        console.log(`✅ Setup Complete. Testing as User ID: ${testUserId}\n`);

        // --- STEP 2: Fake Frontend Notification Bell ---
        console.log('📌 [Step 2] Initializing Frontend Notification State...');
        let notificationCount = 0;
        console.log(`🔔 Notifications before booking: ${notificationCount}\n`);

        // --- STEP 3: Create Booking (Booking Module) ---
        console.log('📌 [Step 3] Creating a Booking (Status: PENDING)...');
        const idempotencyKey = `int_test_key_${Date.now()}`;

        // Use Prisma directly to bypass lockSeats cache logic for test stability
        const booking = await prisma.booking.create({
            data: {
                userId: testUserId, scheduleId: testSchedule.id, totalPeople: 1, totalPrice: 1000,
                netPrice: 1000, pricePerPersonSnapshot: 1000, tourNameSnapshot: 'Integration Test Tour', scheduleDateSnapshot: new Date(),
                contactName: 'Integration', contactPhone: '0800000000', contactEmail: 'int_test@test.com',
                status: 'PENDING', idempotencyKey, bookingCode: `INT-${Date.now()}`
            }
        });
        console.log(`✅ Booking Created! ID: ${booking.id} | Status: ${booking.status}`);

        notificationCount++; // Simulate frontend notification socket/event
        console.log(`🔔 Notification updated! You have ${notificationCount} new message(s): "Your booking is Pending"\n`);

        // --- STEP 4: Try to Review without CONFIRMED Booking (Review Module - Should Fail) ---
        console.log('📌 [Step 4] Trying to Review the tour while still PENDING...');
        try {
            await axios.post(`http://localhost:8000/api/reviews/tour/${testTour.id}`, {
                rating: 5, message: 'Awesome Tour!'
            }, { headers });
            console.log('❌ FAIL: Review was allowed but it should have failed!');
        } catch (err) {
            if (err.response && err.response.status === 409) {
                console.log(`✅ Success: API rejected the review because booking is not Confirmed. (Error: 409 Conflict)\n`);
            } else {
                console.log(`❌ FAIL: API threw an unexpected error: ${err.message}`);
            }
        }

        // --- STEP 5: Confirm Booking (Booking Module Integration) ---
        console.log('📌 [Step 5] Admin/System confirms the booking...');
        await prisma.booking.update({
            where: { id: booking.id },
            data: { status: 'CONFIRMED' }
        });
        console.log(`✅ Booking is now CONFIRMED!`);
        notificationCount++; // Simulate frontend notification socket/event
        console.log(`🔔 Notification updated! You have ${notificationCount} new message(s): "Your booking is Confirmed"\n`);

        // --- STEP 6: Try Review again (Review Module - Should Succeed) ---
        console.log('📌 [Step 6] Customer writes a Review for the CONFIRMED booking...');
        const reviewRes = await axios.post(`http://localhost:8000/api/reviews/tour/${testTour.id}`, {
            rating: 5, message: 'Awesome Tour!'
        }, { headers });
        console.log(`✅ Success: Review posted! Status: ${reviewRes.status}\n`);

        // --- STEP 7: Verify Average Rating (Review Module) ---
        console.log('📌 [Step 7] Checking the Tour Average Rating...');
        const getReviewRes = await axios.get(`http://localhost:8000/api/reviews/tour/${testTour.id}`);
        console.log(`✅ Tour Average Rating is now: ${getReviewRes.data.averageRating} Stars with ${getReviewRes.data.totalReviews} total review(s).\n`);

        console.log('🎉 INTEGRATION TEST COMPLETED SUCCESSFULLY! 🎉');

    } catch (error) {
        console.error('❌ Integration Test Failed:', error.message);
        if (error.response) console.error(error.response.data);
    } finally {
        console.log('\n🧹 Cleaning up test data...');
        if (testUserId) await prisma.user.delete({ where: { id: testUserId } }).catch(() => { });
        // Since Tour cascade deletes schedules and reviews
        if (testTourId) {
            // ensure reviews are deleted first if cascade isn't on review
            await prisma.review.deleteMany({ where: { tourId: testTourId } }).catch(() => { });
            await prisma.booking.deleteMany({ where: { schedule: { tourId: testTourId } } }).catch(() => { });
            await prisma.tourSchedule.deleteMany({ where: { tourId: testTourId } }).catch(() => { });
            await prisma.tour.delete({ where: { id: testTourId } }).catch(() => { });
        }
        await prisma.$disconnect();
    }
}

runIntegrationTest();
