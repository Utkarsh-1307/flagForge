require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const validate = require('./middleware/validate');
const { featureCheckSchema } = require('./validators/featureFlag.validator');
const flagController = require('./controllers/featureFlag.controller');

const authRoutes = require('./routes/auth.routes');
const orgRoutes = require('./routes/organization.routes');
const flagRoutes = require('./routes/featureFlag.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/organizations', orgRoutes);
app.use('/feature-flags', flagRoutes);

// Public endpoint — no auth required
app.post('/feature-check', validate(featureCheckSchema), flagController.checkFeature);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });

module.exports = app;
