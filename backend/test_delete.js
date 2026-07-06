const http = require('http');

const loginData = JSON.stringify({
  email: 'arahman.contact1@gmail.com',
  password: 'Ashik0786@'
});

const reqLogin = http.request({
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(loginData)
  }
}, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    try {
      const data = JSON.parse(body);
      const token = data.accessToken;
      if (!token) {
        console.error('Failed to login:', data);
        return;
      }
      console.log('Logged in successfully. Access token obtained.');
      
      // Attempt to delete property 50012
      const reqDelete = http.request({
        hostname: 'localhost',
        port: 5000,
        path: '/api/properties/50012',
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }, (resDelete) => {
        let deleteBody = '';
        resDelete.on('data', (chunk) => deleteBody += chunk);
        resDelete.on('end', () => {
          console.log('DELETE response status code:', resDelete.statusCode);
          console.log('DELETE response body:', deleteBody);
        });
      });
      reqDelete.on('error', (err) => {
        console.error('DELETE request error:', err);
      });
      reqDelete.end();
    } catch (e) {
      console.error('Error parsing login response:', e);
    }
  });
});

reqLogin.on('error', (err) => {
  console.error('Login request error:', err);
});

reqLogin.write(loginData);
reqLogin.end();
