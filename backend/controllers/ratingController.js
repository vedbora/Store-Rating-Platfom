const { Rating, Store, User } = require('../models');

// POST /api/ratings
exports.submitRating = async (req, res) => {
  try {
    const { storeId, rating } = req.body;
    const userId = req.user.id;

    // Check store existence
    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    // Check if user has already rated this store
    const existingRating = await Rating.findOne({ where: { userId, storeId } });
    if (existingRating) {
      return res.status(400).json({ message: 'You have already rated this store. Please update your existing rating instead.' });
    }

    // Create rating
    const newRating = await Rating.create({
      userId,
      storeId,
      rating
    });

    return res.status(201).json({
      message: 'Rating submitted successfully.',
      rating: newRating
    });
  } catch (error) {
    console.error('Error submitting rating:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// PUT /api/ratings/:id
exports.updateRating = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Find rating
    const existingRating = await Rating.findByPk(id);
    if (!existingRating) {
      return res.status(404).json({ message: 'Rating not found.' });
    }

    // Authorization check: only rating author can update
    if (existingRating.userId !== userId) {
      return res.status(403).json({ message: 'Unauthorized. You can only update your own ratings.' });
    }

    // Update
    existingRating.rating = rating;
    await existingRating.save();

    return res.json({
      message: 'Rating updated successfully.',
      rating: existingRating
    });
  } catch (error) {
    console.error('Error updating rating:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET /api/ratings/store/:storeId
exports.getRatingsByStore = async (req, res) => {
  try {
    const { storeId } = req.params;
    
    // Check store
    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    const ratings = await Rating.findAll({
      where: { storeId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json(ratings);
  } catch (error) {
    console.error('Error fetching store ratings:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
