const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',      require('./routes/auth'));
app.use('/api/stations',  require('./routes/stations'));
app.use('/api/trains',    require('./routes/trains'));
app.use('/api/tickets',   require('./routes/tickets'));
app.use('/api/smartcard', require('./routes/smartcard'));
app.use('/api/admin',     require('./routes/admin'));

const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || '127.0.0.1';
app.listen(PORT, HOST, () => console.log(`Server running at http://${HOST}:${PORT}`));
