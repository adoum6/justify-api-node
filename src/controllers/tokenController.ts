import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const SECRET = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';

export function generateTokenController(req: Request, res: Response) {
  const { email } = req.body;
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Email requis et doit être une chaîne' });
  }
  
  const token = jwt.sign({ email }, SECRET, { expiresIn: '1d' });

  res.json({ token });
}
