import express from 'express';
import type { Request, Response, NextFunction } from 'express';

import type { AuthenticatedRequest } from '../middleware/authMiddleware.ts';

const usageQuota: Record<string, { wordsToday: number; lastReset: number }> = {};
const WORDS_LIMIT = 8000;

function justifyLine(words: string[], lineLength: number): string {
  if (words.length === 1) return words[0].padEnd(lineLength, ' ');

  const totalWordsLength = words.reduce((sum, w) => sum + w.length, 0);
  const spacesToFill = lineLength - totalWordsLength;
  const slots = words.length - 1;
  const spacesPerSlot = Math.floor(spacesToFill / slots);
  let extraSpaces = spacesToFill % slots;

  let line = '';
  for (let i = 0; i < words.length; i++) {
    line += words[i];
    if (i < slots) {
      line += ' '.repeat(spacesPerSlot + (extraSpaces > 0 ? 1 : 0));
      if (extraSpaces > 0) extraSpaces--;
    }
  }
  return line;
}

function justifyText(text: string, lineLength = 80): string {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let lineWords: string[] = [];
  let lineLen = 0;

  for (const word of words) {
    if (lineLen + word.length + lineWords.length > lineLength) {
      lines.push(justifyLine(lineWords, lineLength));
      lineWords = [];
      lineLen = 0;
    }
    lineWords.push(word);
    lineLen += word.length;
  }
  if (lineWords.length) {
    lines.push(lineWords.join(' '));
  }

  return lines.join('\n');
}

export function justifyController(req: AuthenticatedRequest, res: Response) {
  const userEmail = req.user?.email;
  if (!userEmail) return res.status(401).json({ error: 'Utilisateur non authentifié' });

  const text = req.body;
  if (!text || typeof text !== 'string') return res.status(400).json({ error: 'Texte requis en body' });

  const wordsCount = text.trim().split(/\s+/).length;
  
  const today = new Date().setHours(0,0,0,0);
  let usage = usageQuota[userEmail];
  if (!usage || usage.lastReset !== today) {
    usageQuota[userEmail] = { wordsToday: 0, lastReset: today };
    usage = usageQuota[userEmail];
  }
  
  if (usage.wordsToday + wordsCount > WORDS_LIMIT) {
    return res.status(402).json({ error: 'Quota de mots dépassé pour aujourd\'hui' });
  }
  
  usage.wordsToday += wordsCount;

  const justified = justifyText(text, 80);
  res.type('text/plain').send(justified);
}
