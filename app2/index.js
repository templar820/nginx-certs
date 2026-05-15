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
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[APP1] Ошибка при обращении к соседу:', error.message);
    res.status(500).json({
      error: 'Не удалось связаться с соседом',
      details: error.message
    });
  }
});


app.listen(PORT, () => {
  console.log(`[APP1] Приложение 1 запущено на порту ${PORT}`);
});
