const express = require('express');
const axios = require('axios');
const https = require('https');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

let mtlsAgent;
function getMtlsAgent() {
    if (!mtlsAgent) {
        mtlsAgent = new https.Agent({
            cert: fs.readFileSync('/app/certs/client.crt'),
            key:  fs.readFileSync('/app/certs/client.key'),
            ca:   fs.readFileSync('/app/certs/ca.crt'),
        });
    }
    return mtlsAgent;
}

app.get('/health', (req, res) => {
    res.json({ status: 'ok', app: 'app2' });
});

app.get('/hello', (req, res) => {
    console.log('[APP2] Привет из приложения 2');
    const clientCN = req.headers['x-ssl-client-cn'] || null;
    res.json({
        message: 'Привет из приложения 2',
        clientCN,
        timestamp: new Date().toISOString()
    });
});

app.get('/call-neighbor', async (req, res) => {
    try {
        console.log('[APP2] Стучусь в соседа через nginx1 с mTLS...');
        const response = await axios.get(`${process.env.NEIGHBOR_URL}/hello`, {
            httpsAgent: getMtlsAgent()
        });
        res.json({
            message: 'Привет из приложения 2',
            neighborResponse: response.data,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('[APP2] Ошибка при обращении к соседу:', error.message);
        res.status(500).json({
            error: 'Не удалось связаться с соседом',
            details: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`[APP2] Приложение 2 запущено на порту ${PORT}`);
});
