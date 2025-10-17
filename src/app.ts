import express from 'express';
import cors from 'cors';

import { generateTokenController } from './controllers/tokenController.ts';
import { justifyController } from './controllers/justifyController.ts';
import { authMiddleware } from './middleware/authMiddleware.ts';

const app = express();
app.get('/', (req, res) => {
  res.send('Hello World !');
});

app.use(cors());
app.use(express.json());
app.use(express.text());

app.post('/api/token', generateTokenController);

app.post('/api/justify', authMiddleware, justifyController);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
