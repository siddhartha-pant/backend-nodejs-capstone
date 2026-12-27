
const express = require('express');
const router = express.Router();
const connectToDatabase = require('../models/db');
const logger = require('../logger');

// Search items by category
router.get('/', async (req, res, next) => {
    try {
        logger.info('/search called');

        const db = await connectToDatabase();

        const query = {};

        if (req.query.category) {
            query.category = {
                $regex: req.query.category,
                $options: 'i'
            };
        }

        const collection = db.collection('secondChanceItems');

        const items = await collection.find(query).toArray();

        res.status(200).json({
            success: true,
            count: items.length,
            items: items
        });

    } catch (error) {
        logger.error('Search failed', error);
        next(error);
    }
});

module.exports = router;
