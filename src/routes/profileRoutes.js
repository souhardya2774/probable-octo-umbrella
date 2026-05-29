const express = require('express');
const ProfileController = require('../controllers/ProfileController');

const router = express.Router();

// Analyze a GitHub profile
router.post('/analyze/:username', ProfileController.analyzeProfile);

// Get a single profile from database
router.get('/profile/:username', ProfileController.getSingleProfile);

// Get all analyzed profiles
router.get('/profiles', ProfileController.getAllProfiles);

// Get statistics
router.get('/statistics', ProfileController.getStatistics);

// Delete a profile
router.delete('/profile/:username', ProfileController.deleteProfile);

module.exports = router;
