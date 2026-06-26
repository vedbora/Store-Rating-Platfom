const { Store, Rating, User } = require('../models');
const { Op } = require('sequelize');

// GET /api/stores
exports.getStores = async (req, res) => {
  try {
    const { search, sortBy, order, page = 1, limit = 10 } = req.query;
    const userId = req.user ? req.user.id : null;

    // Search condition
    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { address: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    // Fetch stores with owner and ratings
    const stores = await Store.findAll({
      where,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Rating,
          as: 'ratings',
          attributes: ['id', 'userId', 'rating', 'createdAt']
        }
      ]
    });

    // Map stores to include averageRating and userSubmittedRating
    let mappedStores = stores.map(store => {
      const ratings = store.ratings || [];
      const totalRatings = ratings.length;
      const averageRating = totalRatings > 0 
        ? parseFloat((ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(2)) 
        : 0;

      // Check if current user submitted a rating
      const userRatingObj = userId ? ratings.find(r => r.userId === userId) : null;
      const userRating = userRatingObj ? userRatingObj.rating : null;
      const userRatingId = userRatingObj ? userRatingObj.id : null;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId,
        owner: store.owner,
        averageRating,
        totalRatings,
        userSubmittedRating: userRating,
        userRatingId: userRatingId
      };
    });

    // Sort mapped results
    const sortField = sortBy || 'name'; 
    const sortOrder = order && ['ASC', 'DESC'].includes(order.toUpperCase()) ? order.toUpperCase() : 'ASC';

    mappedStores.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (valA === undefined || valA === null) valA = sortOrder === 'ASC' ? Infinity : -Infinity;
      if (valB === undefined || valB === null) valB = sortOrder === 'ASC' ? Infinity : -Infinity;

      if (typeof valA === 'string') {
        return sortOrder === 'ASC' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return sortOrder === 'ASC' 
          ? valA - valB 
          : valB - valA;
      }
    });

    // Paginate in memory
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;
    const paginatedStores = mappedStores.slice(offset, offset + limitNum);

    return res.json({
      totalItems: mappedStores.length,
      totalPages: Math.ceil(mappedStores.length / limitNum),
      currentPage: pageNum,
      stores: paginatedStores
    });
  } catch (error) {
    console.error('Error fetching stores:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET /api/stores/:id
exports.getStoreById = async (req, res) => {
  try {
    const { id } = req.params;
    const store = await Store.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email', 'address']
        },
        {
          model: Rating,
          as: 'ratings',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ]
    });

    if (!store) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    const ratings = store.ratings || [];
    const totalRatings = ratings.length;
    const averageRating = totalRatings > 0 
      ? parseFloat((ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(2)) 
      : 0;

    return res.json({
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      ownerId: store.ownerId,
      owner: store.owner,
      averageRating,
      totalRatings,
      ratings
    });
  } catch (error) {
    console.error('Error fetching store by ID:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// POST /api/stores
exports.createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    // Check if ownerId exists and has owner role
    if (ownerId) {
      const owner = await User.findByPk(ownerId);
      if (!owner || owner.role !== 'owner') {
        return res.status(400).json({ message: 'Invalid Owner. User must exist and have the Store Owner role.' });
      }

      // Check if owner is already assigned to a store
      const existingStore = await Store.findOne({ where: { ownerId } });
      if (existingStore) {
        return res.status(400).json({ message: 'This owner is already assigned to another store.' });
      }
    }

    const store = await Store.create({
      name,
      email,
      address,
      ownerId: ownerId || null
    });

    return res.status(201).json({
      message: 'Store created successfully.',
      store
    });
  } catch (error) {
    console.error('Error creating store:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
