/**
 * STEP 1 — Perception Agent
 * Classifies photos of civic issues using Gemini AI
 * 
 * Can be used as:
 * 1. CLI: node step1-perception-agent.js path/to/photo.jpg
 * 2. Module: import { classifyIssue } from './step1-perception-agent.js'
 */

import fs from 'fs';
import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM_PROMPT = `You are the Perception Agent for NagarSeva, a civic grievance platform.
You receive an image of a reported civic issue and an optional citizen description.

Classify the issue and respond with ONLY valid JSON, no preamble, no markdown fences:
{
  "issueType": one of ["pothole","streetlight","drainage","illegal_dumping","unsafe_area","encroachment","other"],
  "severity": one of ["LOW","MEDIUM","HIGH","CRITICAL"],
  "confidence": float 0-1,
  "detectedObjects": [string],
  "reasoning": "one sentence explaining the severity call",
  "safetyRisk": boolean
}

Severity guide:
- CRITICAL: open manholes, exposed live wires, structural collapse risk
- HIGH: large potholes on main roads, non-functional streetlights on high-traffic routes, blocked drains causing flooding
- MEDIUM: minor potholes, cosmetic damage, isolated illegal dumping
- LOW: encroachment on footpaths, aesthetic issues

Never invent details not visible in the image. If unclear, set confidence low and issueType "other".`;

/**
 * Classify a civic issue from an image
 * @param {string} imagePath - Path to the image file
 * @param {string} citizenDescription - Optional description from citizen
 * @returns {Promise<Object>} Classification result with issueType, severity, confidence, etc.
 */
export async function classifyIssue(imagePath, citizenDescription = '') {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

  const imageData = fs.readFileSync(imagePath).toString('base64');
  const mimeType = imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';

  const result = await model.generateContent([
    SYSTEM_PROMPT,
    { inlineData: { data: imageData, mimeType } },
    `Citizen description: ${citizenDescription || '(none provided)'}`,
  ]);

  const text = result.response.text().replace(/```json|```/g, '').trim();
  return JSON.parse(text);
}

/**
 * CLI: Run this file directly to classify an image
 * Usage: GEMINI_API_KEY=your_key node step1-perception-agent.js path/to/photo.jpg
 */
if (import.meta.url === `file://${process.argv[1]}`) {
  const imagePath = process.argv[2];
  if (!imagePath) {
    console.error('Usage: GEMINI_API_KEY=your_key node step1-perception-agent.js path/to/photo.jpg');
    process.exit(1);
  }

  try {
    const result = await classifyIssue(imagePath, 'Reported by a citizen');
    console.log('\n=== Perception Agent Output ===\n');
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}
