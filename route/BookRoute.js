const express = require('express');
const FartuboLibrary = require('../database/db.js');
const user = require('../middleware/Users');
const roleCheck = require('../middleware/roleCheck');

const booksRouter = express.Router();

booksRouter.get('/', (req, res) => {
  const { free } = req.query;
  let books = FartuboLibrary.Books;
  
  if (free === 'true') {
    books = books.filter(book => book.is_free);
  }
  
  res.json(books);
});

booksRouter.get('/:id', (req, res) => {
  const book = FartuboLibrary.findBookById(req.params.id);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.send(book);
});

booksRouter.post('/', user, roleCheck(['admin']), (req, res) => {
  const newBook = {
    id: Date.now(),
    ...req.body,
    created_at: new Date().toISOString()
  };
  FartuboLibrary.Books.push(newBook);
  res.status(201).json(newBook);
});
  
booksRouter.put('/:id', user, roleCheck(['admin']), (req, res) => {
  const bookIndex = FartuboLibrary.Books.findIndex(b => b.id === Number(req.params.id));
  if (bookIndex === -1) return res.status(404).json({ error: 'Book not found' });
  
  FartuboLibrary.Books[bookIndex] = { ...FartuboLibrary.Books[bookIndex], ...req.body };
  res.json(FartuboLibrary.Books[bookIndex]);
});


booksRouter.delete('/:id', user, roleCheck(['admin']), (req, res) => {
  const bookIndex = FartuboLibrary.Books.findIndex(b => b.id === Number(req.params.id));
  if (bookIndex === -1) return res.status(404).json({ error: 'Book not found' });
  
  FartuboLibrary.Books.splice(bookIndex, 1);
  res.json({ message: 'Book deleted' });
});

module.exports = booksRouter;
