import cors from 'cors';
import express from 'express';
import { calculate } from './calculator.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.post('/calculate', (req, res) => {
  const { expression } = req.body;

  try {
    const result = calculate(expression);
    res.json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Calculator backend running on http://localhost:${PORT}`);
});
