const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3001;
app.use(express.json());



app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'app1' });
});
app.get('/hello', (req, res) => {
  console.log('[APP1] Привет из приложения 1');
  res.json({
    message: 'Привет из приложения 1',
    timestamp: new Date().toISOString()
  });
});
app.get('/call-neighbor', async (req, res) => {
  try {
    console.log('[APP1] Стучусь в соседа (app2)...');
    const response = await axios.get('http://app2:3002/hello');
    res.json({
      message: 'Привет из приложения 1',
      neighborResponse: response.data,
      timest{
  "name": "app1",
  "version"   }  "version": "1.ro  "main": "index.js"or  "scripts": {
    "?     "start": а  },
  "dependencies": {
  ',  "ro    "express": "^4s.    "axios": "^1.4.0"
      }
}
