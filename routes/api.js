const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const submissionsFile = path.join(__dirname, '..', 'data', 'submissions.json');

fs.mkdirSync(path.dirname(submissionsFile), { recursive: true });
if (!fs.existsSync(submissionsFile)) {
  fs.writeFileSync(submissionsFile, JSON.stringify([], null, 2), 'utf-8');
}

router.post('/intake', (req, res) => {
  const { track, name, contact, websiteOrLink, focusOrRole, notes } = req.body || {};

  if (!name || !contact || !track) {
    return res.status(400).json({
      ok: false,
      error: 'Please provide your name, contact (email or WhatsApp), and track.'
    });
  }

  const entry = {
    id: `L21-${Date.now().toString(36).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    track: track === 'founders' ? 'FOUNDERS_ROOM_PUNE' : 'VISIBILITY_GROWTH_REVIEW',
    name: String(name).trim(),
    contact: String(contact).trim(),
    websiteOrLink: String(websiteOrLink || '').trim(),
    focusOrRole: String(focusOrRole || '').trim(),
    notes: String(notes || '').trim()
  };

  let existing = [];
  try {
    existing = JSON.parse(fs.readFileSync(submissionsFile, 'utf-8'));
    if (!Array.isArray(existing)) existing = [];
  } catch (_) {
    existing = [];
  }

  existing.push(entry);
  fs.writeFileSync(submissionsFile, JSON.stringify(existing, null, 2), 'utf-8');

  return res.status(201).json({
    ok: true,
    referenceId: entry.id,
    message:
      entry.track === 'FOUNDERS_ROOM_PUNE'
        ? 'Request received for the LEVEL 21® Founders Room (Pune). Zero-agenda intro queued.'
        : 'Growth & Visibility diagnostic request logged with LEVEL 21®.'
  });
});

module.exports = router;
