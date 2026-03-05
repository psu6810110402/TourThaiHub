const axios = require('axios');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runTests() {
    console.log('--- Testing Tour Average Rating API ---');

    try {
        // 1. Find a tour WITH reviews
        const reviewWithTour = await prisma.review.findFirst();
        if (reviewWithTour) {
            const tourIdWithReviews = reviewWithTour.tourId;
            console.log(`\n[Test 1] Testing Tour WITH Review: ${tourIdWithReviews}`);
            const res1 = await axios.get(`http://localhost:8000/api/reviews/tour/${tourIdWithReviews}`);
            console.log('Response:');
            console.dir(res1.data, { depth: null });
            if (res1.data.averageRating > 0 && res1.data.totalReviews >= 1) {
                console.log('✅ Pass: Calculated average rating and count correctly.');
            } else {
                console.log('❌ Fail: Expected averageRating > 0');
            }
        } else {
            console.log('\n[Test 1] Skipped. No reviews found in DB to test.');
        }

        // 2. Find a tour WITHOUT reviews
        const allTours = await prisma.tour.findMany({ select: { id: true } });
        const reviewedTourIds = (await prisma.review.groupBy({ by: ['tourId'] })).map(r => r.tourId);
        const tourWithoutReview = allTours.find(t => !reviewedTourIds.includes(t.id));

        if (tourWithoutReview) {
            const tourIdWithoutReviews = tourWithoutReview.id;
            console.log(`\n[Test 2] Testing Tour WITHOUT Review: ${tourIdWithoutReviews}`);
            const res2 = await axios.get(`http://localhost:8000/api/reviews/tour/${tourIdWithoutReviews}`);
            console.log('Response:');
            console.dir(res2.data, { depth: null });
            if (res2.data.averageRating === 0 && res2.data.totalReviews === 0) {
                console.log('✅ Pass: no reviews = 0 (handled null properly).');
            } else {
                console.log('❌ Fail: no reviews should return 0');
            }
        } else {
            console.log('\n[Test 2] Skipped. Could not find a tour without reviews.');
        }

    } catch (err) {
        console.error('Error during testing:', err.message);
        if (err.response) {
            console.error(err.response.data);
        }
    } finally {
        await prisma.$disconnect();
    }
}

runTests();
