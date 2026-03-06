import axios from 'axios';

async function testLogin() {
  const url = 'http://localhost:8000/api/auth/login';
  const credentials = {
    email: 'somchai@gmail.com',
    password: 'User@1234'
  };

  try {
    console.log(`Attempting login for: ${credentials.email}`);
    const response = await axios.post(url, credentials);
    console.log('Login Success!');
    console.log('Status:', response.status);
    const cookies = response.headers['set-cookie'];
    console.log('Cookies received:', !!cookies);
    if (cookies) {
      const hasToken = cookies.some(c => c.includes('access_token'));
      console.log('Access Token Cookie present:', hasToken);
    }
  } catch (error: any) {
    if (error.response) {
      console.error('Login Failed!');
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Network Error:', error.message);
    }
  }
}

testLogin();
