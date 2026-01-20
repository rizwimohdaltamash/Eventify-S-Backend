const prisma = require('../lib/prisma');

// Get all events with attendee count and available slots (public endpoint)
exports.getPublicEvents = async (req, res) => {
  try {
    const userId = req.user?.id; // Get user ID from token if authenticated
    
    const events = await prisma.event.findMany({
      include: {
        _count: {
          select: { 
            attendees: true,
            // Count only approved attendees for capacity calculation
            attendees: {
              where: { status: 'APPROVED' }
            }
          }
        },
        // Include user's booking if authenticated
        attendees: userId ? {
          where: {
            userId: userId
          },
          select: {
            id: true,
            status: true,
            createdAt: true
          }
        } : false
      },
      orderBy: {
        date: 'asc',
      },
    });

    // Add computed fields for each event
    const eventsWithAvailability = events.map(event => {
      const approvedCount = event._count.attendees;
      const userBooking = userId && event.attendees && event.attendees.length > 0 
        ? event.attendees[0] 
        : null;
      
      return {
        ...event,
        attendeeCount: approvedCount,
        availableSlots: event.capacity - approvedCount,
        isFull: approvedCount >= event.capacity,
        userHasBooked: !!userBooking,
        userBookingStatus: userBooking?.status || null,
        userBookingId: userBooking?.id || null,
        attendees: undefined, // Remove from public response
        _count: undefined // Remove internal count object
      };
    });

    res.json(eventsWithAvailability);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all events
exports.getAllEvents = async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      include: {
        attendees: true,
      },
      orderBy: {
        date: 'asc',
      },
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single event
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        attendees: true,
      },
    });
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create event
exports.createEvent = async (req, res) => {
  try {
    const { title, description, location, date, capacity } = req.body;
    
    const event = await prisma.event.create({
      data: {
        title,
        description,
        location,
        date: new Date(date),
        capacity: parseInt(capacity),
      },
    });
    
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update event
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, location, date, capacity } = req.body;
    
    const event = await prisma.event.update({
      where: { id },
      data: {
        title,
        description,
        location,
        date: date ? new Date(date) : undefined,
        capacity: capacity ? parseInt(capacity) : undefined,
      },
    });
    
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete event
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    
    await prisma.event.delete({
      where: { id },
    });
    
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
