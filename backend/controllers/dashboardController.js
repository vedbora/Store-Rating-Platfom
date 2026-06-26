const { User, Store, Rating } = require('../models');

// GET /api/dashboard/admin
exports.getAdminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    return res.json({
      totalUsers,
      totalStores,
      totalRatings
    });
  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET /api/dashboard/owner
exports.getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    // Find the store owned by this user
    const store = await Store.findOne({ where: { ownerId } });
    if (!store) {
      return res.json({
        hasStore: false,
        storeName: null,
        averageRating: 0,
        totalRatings: 0,
        ratings: []
      });
    }

    // Get all ratings for this store
    const ratings = await Rating.findAll({
      where: { storeId: store.id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    const totalRatings = ratings.length;
    const averageRating = totalRatings > 0 
      ? parseFloat((ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(2)) 
      : 0;

    // Format list of users who rated
    const ratingsList = ratings.map(r => ({
      id: r.id,
      rating: r.rating,
      date: r.createdAt,
      userName: r.user ? r.user.name : 'Unknown User',
      userEmail: r.user ? r.user.email : 'N/A'
    }));

    return res.json({
      hasStore: true,
      storeName: store.name,
      storeAddress: store.address,
      averageRating,
      totalRatings,
      ratings: ratingsList
    });
  } catch (error) {
    console.error('Error fetching owner dashboard stats:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
