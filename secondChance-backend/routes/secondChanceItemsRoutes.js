
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { ObjectId } = require('mongodb');

const router = express.Router();
const connectToDatabase = require('../models/db');
const logger = require('../logger');

// Upload directory
const directoryPath = path.join(__dirname, '../public/images');

// Create upload directory if it does not exist
if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, directoryPath);
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + '-' +
            file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
        cb(null, uniqueName);
    }
});

const upload = multer({ storage: storage });

// GET all items
router.get('/', async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('secondChanceItems');

        const items = await collection.find({}).toArray();

        res.status(200).json(items);
    } catch (error) {
        logger.error('Error retrieving items', error);
        next(error);
    }
});

// POST a new item with file upload
router.post('/', upload.single('file'), async (req, res, next) => {
    try {
        const db = await connectToDatabase();
        const collection = db.collection('secondChanceItems');

        const secondChanceItem = {
            ...req.body,
            imageUrl: req.file
                ? `/images/${req.file.filename}`
                : (req.body.imageUrl || ''),
            status: req.body.status || 'available'
        };

        const result = await collection.insertOne(secondChanceItem);

        const insertedItem = await collection.findOne({
            _id: result.insertedId
        });

        res.status(201).json(insertedItem);
    } catch (error) {
        logger.error('Error adding item', error);
        next(error);
    }
});

// GET one item by ID
router.get('/:id', async (req, res, next) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid item ID' });
        }

        const db = await connectToDatabase();
        const collection = db.collection('secondChanceItems');

        const item = await collection.findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        res.status(200).json(item);
    } catch (error) {
        logger.error('Error retrieving item', error);
        next(error);
    }
});

// UPDATE an existing item
router.put('/:id', async (req, res, next) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid item ID' });
        }

        const db = await connectToDatabase();
        const collection = db.collection('secondChanceItems');

        const result = await collection.updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: req.body }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Item not found' });
        }

        const updatedItem = await collection.findOne({
            _id: new ObjectId(req.params.id)
        });

        res.status(200).json(updatedItem);
    } catch (error) {
        logger.error('Error updating item', error);
        next(error);
    }
});

// DELETE an existing item
router.delete('/:id', async (req, res, next) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'Invalid item ID' });
        }

        const db = await connectToDatabase();
        const collection = db.collection('secondChanceItems');

        const result = await collection.deleteOne({
            _id: new ObjectId(req.params.id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Item not found' });
        }

        res.status(200).json({
            message: 'Item deleted successfully'
        });
    } catch (error) {
        logger.error('Error deleting item', error);
        next(error);
    }
});

module.exports = router;
