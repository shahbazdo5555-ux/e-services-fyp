
import 'dotenv/config';
import app from './src/app.js';
import { testConnection } from './src/config/database.js';

const port = process.env.PORT || 5000;
const host = '0.0.0.0';

try {
  await testConnection();

  app.listen(port, host, () => {
    console.log(`E-Services API running on port ${port}`);
  });
} catch (error) {
  console.error('Unable to start API:', error.message);
  process.exit(1);
}

