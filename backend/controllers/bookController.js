import Book from '../models/Book.js';
import Users from '../models/User.js';
import Seller from '../models/Seller.js';
import mongoose from 'mongoose';
import asyncHandler from 'express-async-handler';

export const createBook = asyncHandler(async (req, res) => {
    const { title, author, description, price, genre, image } = req.body;

    let sellerId = undefined;
    if (req.user && req.user.role === 'seller') {
        const sellerProfile = await Seller.findOne({ user: req.user._id });
        if (!sellerProfile) return res.status(403).json({ message: 'Seller profile not found' });
        sellerId = sellerProfile._id;
    }

    const book = await Book.create({
        title,
        author,
        description,
        price,
        genre,
        image,
        createdBy: req.user._id,
        seller: sellerId
    });
    res.status(201).json({ message: 'Book created successfully', book });
});

export const createManyBooks = asyncHandler(async (req, res) => {
    const books = req.body;

    console.log("📦 Bulk import request received:", books.length, "items");
    console.log("Sample item:", books[0]);

    if (!Array.isArray(books) || books.length === 0) {
        return res.status(400).json({ message: 'Input must be a non-empty array of books' });
    }

    const validStructureBooks = books.filter(p =>
        p.title && p.author && p.price !== undefined && p.description && p.genre && p.image
    );
    const invalidStructureCount = books.length - validStructureBooks.length;

    if (invalidStructureCount > 0) {
        console.log("❌ Invalid structure items:", books.filter(p =>
            !p.title || !p.author || p.price === undefined || !p.description || !p.genre || !p.image
        ).map(p => ({ title: p.title, author: p.author, price: p.price, description: p.description, genre: p.genre, image: p.image })));
    }

    if (validStructureBooks.length === 0) {
        return res.status(400).json({
            message: 'No valid books found in input. All entries missing required fields.',
            importedCount: 0,
            skippedCount: 0,
            failedCount: invalidStructureCount
        });
    }

    const queryConditions = validStructureBooks.map(p => ({
        title: p.title,
        author: p.author
    }));

    let newBooks = validStructureBooks;

    if (queryConditions.length > 0) {
        const existingBooks = await Book.find({ $or: queryConditions });

        const existingSet = new Set(
            existingBooks.map(p => `${p.title.trim().toLowerCase()}|${p.author.trim().toLowerCase()}`)
        );

        newBooks = validStructureBooks.filter(p => {
            const key = `${p.title.trim().toLowerCase()}|${p.author.trim().toLowerCase()}`;
            return !existingSet.has(key);
        });
    }

    const duplicateCount = validStructureBooks.length - newBooks.length;

    if (newBooks.length === 0) {
        return res.status(200).json({
            message: `Import finished. Skipped ${duplicateCount} duplicates.${invalidStructureCount ? ` Discarded ${invalidStructureCount} invalid entries.` : ''}`,
            importedCount: 0,
            skippedCount: duplicateCount,
            failedCount: invalidStructureCount,
            books: []
        });
    }

    const booksWithUser = newBooks.map(book => ({
        ...book,
        createdBy: req.user._id
    }));

    let insertedDocs = [];
    try {
        insertedDocs = await Book.insertMany(booksWithUser, { ordered: false });
    } catch (e) {
        if (e.insertedDocs) {
            insertedDocs = e.insertedDocs;
            console.log("⚠️ Partial insert success:", insertedDocs.length, "of", booksWithUser.length);
        }
        if (!e.insertedDocs && !e.writeErrors) {
            console.error("❌ Critical insertMany error:", e);
            throw e;
        }
    }

    const totalImported = insertedDocs.length;

    res.status(201).json({
        message: `Successfully imported ${totalImported} books. Skipped ${duplicateCount} duplicates.${invalidStructureCount ? ` Failed/Invalid: ${invalidStructureCount}` : ''}`,
        importedCount: totalImported,
        skippedCount: duplicateCount,
        failedCount: invalidStructureCount,
        books: insertedDocs
    });
});

export const getAllBooks = asyncHandler(async (req, res) => {
    const { keyword, genre, priceMin, priceMax, rating, page = 1, limit = 12 } = req.query;

    let query = {};

    if (keyword) {
        query.$or = [
            { title: { $regex: keyword, $options: 'i' } },
            { author: { $regex: keyword, $options: 'i' } },
            { description: { $regex: keyword, $options: 'i' } }
        ];
    }

    if (genre) {
        query.genre = genre;
    }

    if (priceMin || priceMax) {
        query.price = {};
        if (priceMin) query.price.$gte = Number(priceMin);
        if (priceMax) query.price.$lte = Number(priceMax);
    }

    if (rating) {
        query.rating = { $gte: Number(rating) };
    }

    const count = await Book.countDocuments(query);
    const books = await Book.find(query)
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

    res.status(200).json({
        books,
        totalPages: Math.ceil(count / limit),
        currentPage: Number(page),
        totalBooks: count
    });
});

export const getSingleBook = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).json({ message: 'Book not found (Invalid ID)' });
    }

    const book = await Book.findById(id);
    if (!book) {
        return res.status(404).json({ message: 'Book not found' });
    }
    res.status(200).json(book);
});

export const updateBook = asyncHandler(async (req, res) => {
    const { id } = req.params;
    let query = { _id: id };

    if (req.user && req.user.role === 'seller') {
        const seller = await Seller.findOne({ user: req.user._id });
        if (!seller) return res.status(403).json({ message: 'Seller profile not found' });
        query.seller = seller._id;
    }

    const book = await Book.findOneAndUpdate(query, req.body, { new: true });
    if (!book) {
        return res.status(404).json({ message: 'Book not found or not authorized' });
    }
    res.status(200).json(book);
});

export const deleteBook = asyncHandler(async (req, res) => {
    const { id } = req.params;
    let query = { _id: id };

    if (req.user && req.user.role === 'seller') {
        const seller = await Seller.findOne({ user: req.user._id });
        if (!seller) return res.status(403).json({ message: 'Seller profile not found' });
        query.seller = seller._id;
    }

    const book = await Book.findOneAndDelete(query);
    if (!book) {
        return res.status(404).json({ message: 'Book not found or not authorized' });
    }
    res.status(200).json({ message: 'Book deleted successfully' });
});

export const bookCount = asyncHandler(async (req, res) => {
    const count = await Book.countDocuments();
    res.status(200).json({ count });
});

export const userCount = asyncHandler(async (req, res) => {
    const count = await Users.countDocuments();
    res.status(200).json({ count });
});

export const createBookReview = asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;
    const book = await Book.findById(req.params.id);

    if (book) {
        const alreadyReviewed = book.reviews.find(
            (r) => r.user.toString() === req.user._id.toString()
        );

        if (alreadyReviewed) {
            return res.status(400).json({ message: 'Product already reviewed' });
        }

        const review = {
            name: req.user.name,
            rating: Number(rating),
            comment,
            user: req.user._id,
            userImage: req.user.profileImage
        };

        book.reviews.push(review);
        book.numReviews = book.reviews.length;
        book.rating =
            book.reviews.reduce((acc, item) => item.rating + acc, 0) /
            book.reviews.length;

        await book.save();
        res.status(201).json({ message: 'Review added' });
    } else {
        res.status(404).json({ message: 'Book not found' });
    }
});

export const deleteBookReview = asyncHandler(async (req, res) => {
    const { id, reviewId } = req.params;
    const book = await Book.findById(id);

    if (book) {
        book.reviews = book.reviews.filter(
            (r) => r._id.toString() !== reviewId
        );

        book.numReviews = book.reviews.length;

        if (book.numReviews === 0) {
            book.rating = 0;
        } else {
            book.rating =
                book.reviews.reduce((acc, item) => item.rating + acc, 0) /
                book.reviews.length;
        }

        await book.save();
        res.status(200).json({ message: 'Review deleted' });
    } else {
        res.status(404).json({ message: 'Book not found' });
    }
});

export const getAllReviews = asyncHandler(async (req, res) => {
    const books = await Book.find({ 'reviews.0': { $exists: true } }).select('title reviews');

    let allReviews = [];
    books.forEach(book => {
        book.reviews.forEach(review => {
            allReviews.push({
                _id: review._id,
                bookId: book._id,
                bookTitle: book.title,
                user: review.user,
                name: review.name,
                rating: review.rating,
                comment: review.comment,
                createdAt: review.createdAt
            });
        });
    });

    allReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json(allReviews);
});
