const express = require('express');
const FartuboLibrary = require('../database/db.js');
const user = require('../middleware/Users.js');
const roleCheck = require('../middleware/roleCheck.js');

const ChapterRouter = express.Router();


ChapterRouter.get('/books/:bookId/chapters', user, (req, res) => {
  const bookId = req.params.bookId;
  const userId = req.user.id;
  
  // this wil check if the usr can access thr book
  if (!FartuboLibrary.canAccessBook(userId, bookId)) {
    return res.status(403).json({ 
      error: 'Access denied. Purchase or subscribe to access chapters.' 
    });
  }
  
  const chapters = FartuboLibrary.Chapters
    .filter(chapter => chapter.book_id === Number(bookId))
    .sort((a, b) => a.order_number - b.order_number);
    
  res.json(chapters);
});

// GET /api/chapters/:id - Single chapter content (access checked)
ChapterRouter.get('/:id', user, (req, res) => {
  const chapter = FartuboLibrary.findChapterById(req.params.id);
  if (!chapter) return res.status(404).json({ error: 'Chapter not found' });
  
  const bookId = chapter.book_id;
  const userId = req.user.id;
  
  if (!FartuboLibrary.canAccessBook(userId, bookId)) {
    return res.status(403).json({ 
      error: 'Access denied. Purchase or subscribe to read this chapter.' 
    });
  }
  
  res.json(chapter);
});

ChapterRouter.post('/', user, roleCheck(['admin']), (req, res) => {
  const newChapter = {
    id: Date.now(),
    ...req.body,
  };
  FartuboLibrary.Chapters.push(newChapter);
  res.status(201).json(newChapter);
});

ChapterRouter.put('/:id', user, roleCheck(['admin']), (req, res) => {
  const chapterIndex = FartuboLibrary.Chapters.findIndex(c => c.id === Number(req.params.id));
  if (chapterIndex === -1) return res.status(404).json({ error: 'Chapter not found' });
  
  FartuboLibrary.Chapters[chapterIndex] = { 
    ...FartuboLibrary.Chapters[chapterIndex], 
    ...req.body 
  };
  res.json(FartuboLibrary.Chapters[chapterIndex]);
});


ChapterRouter.delete('/:id', user, roleCheck(['admin']), (req, res) => {
  const chapterIndex = FartuboLibrary.Chapters.findIndex(c => c.id === Number(req.params.id));
  if (chapterIndex === -1) return res.status(404).json({ error: 'Chapter not found' });
  
  FartuboLibrary.Chapters.splice(chapterIndex, 1);
  res.json({ message: 'Chapter deleted' });
});

module.exports = ChapterRouter;
