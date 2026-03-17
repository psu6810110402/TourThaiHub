const Omise = require('omise');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Load .env from backend
dotenv.config({ path: path.join(__dirname, 'backend/.env') });

const omise = Omise({
  publicKey: process.env.OMISE_PUBLIC_KEY,
  secretKey: process.env.OMISE_SECRET_KEY,
});

async function testPromptPay() {
  console.log('Testing PromptPay Flow...');
  
  try {
    // 1. Create Source
    const source = await new Promise((resolve, reject) => {
      omise.sources.create({
        type: 'promptpay',
        amount: 10000, // 100.00 THB
        currency: 'thb',
      }, (err, res) => err ? reject(err) : resolve(res));
    });

    console.log('Source Created:', source.id);

    // 2. Create Charge
    const charge = await new Promise((resolve, reject) => {
      omise.charges.create({
        amount: 10000,
        currency: 'thb',
        source: source.id,
        return_uri: 'http://localhost:3010/callback',
      }, (err, res) => err ? reject(err) : resolve(res));
    });

    console.log('Charge Created:', charge.id);
    fs.writeFileSync('promptpay_response.json', JSON.stringify(charge, null, 2));
    console.log('Response saved to promptpay_response.json');

  } catch (error) {
    console.error('Test Failed:', error);
  }
}

testPromptPay();
