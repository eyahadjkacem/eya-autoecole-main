const http = require('http');

const options = {
  hostname: 'localhost',
  port: 8080,
  path: '/api/seances-code/1/inscrits',
  method: 'GET',
  headers: {
    'Authorization': 'Bearer ' // We don't have the token.
  }
};
