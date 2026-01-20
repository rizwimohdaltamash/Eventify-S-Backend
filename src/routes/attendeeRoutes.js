const express = require('express');
const router = express.Router();
const attendeeController = require('../controllers/attendeeController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.get('/', attendeeController.getAllAttendees);
router.get('/event/:eventId', attendeeController.getAttendeesByEvent);
router.post('/', attendeeController.createAttendee);
router.post('/book', attendeeController.bookEvent); // New booking endpoint
router.put('/:id', attendeeController.updateAttendee);
router.patch('/:id/status', authenticateToken, requireAdmin, attendeeController.updateBookingStatus); // Update booking status (admin only)
router.delete('/:id', attendeeController.deleteAttendee);

module.exports = router;
