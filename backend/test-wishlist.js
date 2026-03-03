const http = require('http');

const loginOptions = {
    hostname: 'localhost',
    port: 8000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    }
};

const req = http.request(loginOptions, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        const token = JSON.parse(data).access_token;
        console.log('Got token:', !!token);

        if (!token) return console.error(data);

        http.get('http://localhost:8000/api/tours', (tourRes) => {
            let tourData = '';
            tourRes.on('data', chunk => tourData += chunk);
            tourRes.on('end', () => {
                const tours = JSON.parse(tourData);
                const tourId = tours.data[0]?.id; // 'data' vs 'tours' array key

                console.log('Got tour ID:', tourId);

                // Add to wishlist
                const addReq = http.request({
                    hostname: 'localhost',
                    port: 8000,
                    path: `/api/wishlist/${tourId}`,
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }, (addRes) => {
                    let d = '';
                    addRes.on('data', c => d += c);
                    addRes.on('end', () => console.log('Wishlist response:', addRes.statusCode, d));
                });
                addReq.end();
            });
        });
    });
});
req.write(JSON.stringify({ email: 'user@tourthaihub.com', password: 'user123' }));
req.end();
