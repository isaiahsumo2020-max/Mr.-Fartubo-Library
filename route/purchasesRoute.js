const express = require('express');
const FartuboLibrary = require('../database/db.js');
const users = require('../middleware/Users');

const purchasesRoute = express.Router();


purchasesRoute.post('/', users, async (req, res) => {
  try {
    const { book_id } = req.body;
    const book = FartuboLibrary.findBookById(book_id);
    
    if (!book) return res.status(404).json({ error: 'Book not found' });
    
    // Check if already purchased
    const alreadyPurchased = FartuboLibrary.hasPurchased(req.user.id, book_id);
    if (alreadyPurchased) {
      return res.status(400).json({ error: 'Book already purchased' });
    }
    
    const newPurchase = {
      id: Date.now(),
      user_id: req.user.id,
      book_id: Number(book_id),
      amount_paid: book.price,
      payment_reference: `pay_fartubo_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      created_at: new Date().toISOString()
    };
    
    FartuboLibrary.Purchases.push(newPurchase);
    res.status(201).json({
      message: 'Purchase successful!',
      purchase: newPurchase
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


purchasesRoute.get('/me', users, (req, res) => {

  const userPurchases = FartuboLibrary.Purchases
    .filter(purchase => purchase.user_id === req.user.id)
    .map(purchase => {
      const book = FartuboLibrary.findBookById(purchase.book_id);
      return { ...purchase, book_title: book?.title };
    });
    
  res.json(userPurchases);
});


purchasesRoute.get('/books/:id/access', users, (req, res) => {

  const canAccess = FartuboLibrary.canAccessBook(req.user.id, req.params.id);
  const book = FartuboLibrary.findBookById(req.params.id);
  
  let reason = 'no_access';
  if (!book) reason = 'not_found';
  else if (book.is_free) reason = 'free';
  else if (FartuboLibrary.hasPurchased(req.user.id, req.params.id)) reason = 'purchased';
  else if (FartuboLibrary.hasActiveSubscription(req.user.id)) reason = 'subscriber';
  
  res.json({ 
    can_access: canAccess, 
    reason,
    is_free: book?.is_free || false,
    price: book?.price || 0
  });
});

module.exports = purchasesRoute;
