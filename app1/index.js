const express = require('express');
const axios = require('axios');
const https = require('https');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3001;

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
    res.json({ status: 'ok', app: 'app1' });
});

app.get('/hello', (req, res) => {
    console.log('[APP1] Привет из приложения 1');
    const clientCN = req.headers['x-ssl-client-cn'] || null;
    res.json({
        message: 'Привет из приложения 1',
        clientCN,
        timestamp: new Date().toISOString()
    });
});

app.get('/call-neighbor', async (req, res) => {
    try {
        console.log('[APP1] Стучусь в соседа через nginx2 с mTLS...');
        const response = await axios.get(`${process.env.NEIGHBOR_URL}/hello`, {
            httpsAgent: getMtlsAgent()
        });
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