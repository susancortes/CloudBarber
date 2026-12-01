const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const serviciosRoutes = require('./routes/serviciosRoutes');
const paquetesRoutes = require('./routes/paquetesRoutes');
const barberosRoutes = require('./routes/barberosRoutes');
const authRoutes = require('./routes/authRoutes');
const citasRoutes = require('./routes/citasRoutes');
const clientesRoutes = require('./routes/clientesRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'), {
    dotfiles: 'deny',
    index: false,
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
}));
app.use('/api/clientes', clientesRoutes);
app.use('/api/servicios', serviciosRoutes);
app.use('/api/paquetes', paquetesRoutes);
app.use('/api/barberos', barberosRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/citas', citasRoutes);

// Rutas de prueba
app.get('/', (req, res) => {
    res.json({ mensaje: 'API de CloudBarber funcionando correctamente 🚀' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});