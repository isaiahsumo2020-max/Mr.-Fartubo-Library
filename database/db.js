const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const FartuboLibrary = new sqlite3.Database('./fartubo.db', (err) => {
  if (err) console.error('SQLite error:', err);
  else console.log('SQLite3 connected - fartubo.db created');
});

FartuboLibrary.serialize(() => {

  FartuboLibrary.run(`CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'student',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  FartuboLibrary.run(`CREATE TABLE IF NOT EXISTS Books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    cover_image_url TEXT,
    price REAL DEFAULT 0.0,
    is_free INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  FartuboLibrary.run(`CREATE TABLE IF NOT EXISTS Purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    book_id INTEGER,
    amount_paid REAL,
    payment_reference TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id),
    FOREIGN KEY (book_id) REFERENCES Books(id)
  )`);

  FartuboLibrary.run(`CREATE TABLE IF NOT EXISTS Chapters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    order_number INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (book_id) REFERENCES Books(id)
  )`);

  FartuboLibrary.run(`CREATE TABLE IF NOT EXISTS Subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    plan TEXT NOT NULL,
    start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    end_date DATETIME,
    status TEXT DEFAULT 'active',
    FOREIGN KEY (user_id) REFERENCES Users(id)
  )`);

  FartuboLibrary.get("SELECT COUNT(*) as count FROM Users", (err, row) => {
    if (row && row.count === 0) {
      FartuboLibrary.run(`INSERT INTO Users (full_name, email, password_hash, role) VALUES 
        ('Isaiah Sumo', 'isaiah.sumo@fartubo.com', '$2b$12$examplehash12345678901234567890', 'admin123'),
        ('Bobby Johnson', 'bobby.johnson@example.com', '$2b$12$examplehash45678901234567890123', 'student'),
        ('Jane Legal', 'jane.legal@example.com', '$2b$12$examplehash789012345678901234567', 'subscriber')`);

      FartuboLibrary.run(`INSERT INTO Books (title, description, price, is_free) VALUES 
        ('Contract Law Fundamentals', 'Judge Fartubo guide', 29.99, 0),
        ('Evidence Law Essentials', 'Free legal guide', 0.0, 1)`);

      FartuboLibrary.run(`INSERT INTO Subscriptions (user_id, plan, end_date) VALUES
        (1, 'premium', '2026-12-31'),
        (2, 'basic', '2026-06-30')`);
    }
  });
});


function findUserByEmail(email, callback) {
  FartuboLibrary.get("SELECT * FROM Users WHERE email = ?", [email], (err, row) => {
    callback(err, row);
  });
}

function findUserById(id, callback) {
  FartuboLibrary.get("SELECT * FROM Users WHERE id = ?", [id], (err, row) => {
    callback(err, row);
  });
}
function findBookById(id, callback) {
  FartuboLibrary.get("SELECT * FROM Books WHERE id = ?", [id], (err, row) => {
    callback(err, row);
  });
}

function findChapterById(id, callback) {
  FartuboLibrary.get("SELECT * FROM Chapters WHERE id = ?", [id], (err, row) => {
    callback(err, row);
  });
}

function findSubscriptionByUserId(user_id, callback) {
  FartuboLibrary.get("SELECT * FROM Subscriptions WHERE user_id = ? AND status = 'active'", [user_id], (err, row) => {
    callback(err, row);
  });
}

function findPurchaseByUserId(user_id, callback) {
  FartuboLibrary.all("SELECT * FROM Purchases WHERE user_id = ?", [user_id], (err, rows) => {
    callback(err, rows);
  });
}


module.exports = {
  FartuboLibrary,
  findUserByEmail,
  findUserById,
  findBookById,
  findChapterById,
  findSubscriptionByUserId,
  findPurchaseByUserId
};