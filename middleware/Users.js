const jwt = require('jsonwebtoken');

const users = (req, res, next) => {
  const usersHeader = req.header('Authorization');
  const token = usersHeader && usersHeader.split(' ')[1]; 
  
  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};

module.exports = users;
