const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { FartuboLibrary, findUserByEmail, findUserById } = require('../database/db.js');
const users = require('../middleware/Users');


const userRouter = express.Router();


userRouter.post('/register', async (req, res) => {
  try {
    const { full_name, email, password } = req.body;

    findUserByEmail(email, async (err, existingUser) => {
      if (err) return res.status(500).json({ error: err.message });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
      }

      const password_hash = await bcrypt.hash(password, 12);

      FartuboLibrary.run(
        `INSERT INTO Users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)`,
        [full_name, email, password_hash, 'student'],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          const newUserId = this.lastID;
          const token = jwt.sign({ id: newUserId, role: 'student' }, process.env.JWT_SECRET, { expiresIn: '24h' });

          res.status(201).json({
            token,
            user: { id: newUserId, full_name, email, role: 'student' }
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
userRouter.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    findUserByEmail(email, async (err, user) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
      res.json({
        token,
        user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role }
      });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

userRouter.get('/profile', users, (req, res) => {
  findUserById(req.user.id, (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });
});


userRouter.delete('/delete', users, (req, res) => {
  const userIndex = FartuboLibrary.Users.findIndex(u => u.id === req.user.id);
  if (userIndex === -1) return res.status(404).json({ error: 'User not found' });
  FartuboLibrary.Users.splice(userIndex, 1);
  res.json({ message: 'User deleted successfully' });
});

userRouter.put('/update', users, (req, res) => {
  const userIndex = FartuboLibrary.Users.findIndex(u => u.id === req.user.id);
  if (userIndex === -1) return res.status(404).json({ error: 'User not found' });

  const { full_name, email } = req.body;
  FartuboLibrary.Users[userIndex].full_name = full_name;
  FartuboLibrary.Users[userIndex].email = email;
  res.json({ message: 'User updated successfully', user: FartuboLibrary.Users[userIndex] });
});

module.exports = userRouter;
