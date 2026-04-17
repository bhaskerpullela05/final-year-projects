CREATE DATABASE IF NOT EXISTS bookbasket;
USE bookbasket;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user','admin') DEFAULT 'user',
  avatar VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  image VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS authors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  bio TEXT,
  image VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author_id INT,
  category_id INT,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  stock INT DEFAULT 0,
  isbn VARCHAR(50),
  language VARCHAR(50) DEFAULT 'English',
  pages INT,
  publisher VARCHAR(150),
  published_year YEAR,
  cover_image VARCHAR(255),
  rating DECIMAL(3,2) DEFAULT 0,
  rating_count INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  is_bestseller BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE SET NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  quantity INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  UNIQUE KEY (user_id, book_id)
);

CREATE TABLE IF NOT EXISTS wishlist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  UNIQUE KEY (user_id, book_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending','confirmed','shipped','delivered','cancelled') DEFAULT 'pending',
  shipping_address TEXT NOT NULL,
  payment_method ENUM('cod','online') DEFAULT 'cod',
  payment_status ENUM('pending','paid','failed') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  book_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  rating INT CHECK(rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  UNIQUE KEY (user_id, book_id)
);

-- Seed categories
INSERT IGNORE INTO categories (name, description) VALUES
('Fiction', 'Novels, stories and imaginative works'),
('Non-Fiction', 'Real-world information and analysis'),
('Science & Technology', 'Books on science, tech and engineering'),
('Self Help', 'Personal growth and motivation'),
('Biography', 'Life stories of remarkable people'),
('History', 'Historical events and civilizations'),
('Fantasy', 'Magical worlds and epic adventures'),
('Romance', 'Love stories and relationships'),
('Mystery & Thriller', 'Crime, suspense and detective stories'),
('Children', 'Books for young readers');

-- Seed authors
INSERT IGNORE INTO authors (name, bio) VALUES
('J.K. Rowling', 'British author, best known for the Harry Potter series'),
('George Orwell', 'English novelist known for 1984 and Animal Farm'),
('Yuval Noah Harari', 'Israeli historian and author of Sapiens'),
('Dan Brown', 'American author known for thriller novels'),
('Paulo Coelho', 'Brazilian lyricist and novelist'),
('Chetan Bhagat', 'Indian author and columnist'),
('Ayn Rand', 'Russian-American novelist and philosopher'),
('Stephen Hawking', 'Theoretical physicist and cosmologist');

-- Seed books
INSERT IGNORE INTO books (title, author_id, category_id, description, price, original_price, stock, pages, publisher, published_year, is_featured, is_bestseller) VALUES
('Harry Potter and the Sorcerer''s Stone', 1, 7, 'The first book in the Harry Potter series.', 299, 499, 50, 309, 'Scholastic', 1997, TRUE, TRUE),
('1984', 2, 1, 'A dystopian social science fiction novel.', 199, 349, 30, 328, 'Secker & Warburg', 1949, TRUE, TRUE),
('Sapiens: A Brief History of Humankind', 3, 2, 'A narrative of humanity''s history.', 399, 599, 25, 443, 'Harper', 2011, TRUE, TRUE),
('The Da Vinci Code', 4, 9, 'A mystery thriller novel.', 249, 399, 40, 689, 'Doubleday', 2003, FALSE, TRUE),
('The Alchemist', 5, 4, 'A philosophical novel about following your dreams.', 179, 299, 60, 197, 'HarperOne', 1988, TRUE, TRUE),
('2 States', 6, 1, 'A story of inter-cultural marriage in India.', 149, 249, 35, 272, 'Rupa Publications', 2009, FALSE, FALSE),
('Atlas Shrugged', 7, 1, 'A story that explores Rand''s philosophy of Objectivism.', 499, 699, 15, 1168, 'Random House', 1957, FALSE, FALSE),
('A Brief History of Time', 8, 3, 'A landmark volume in science writing.', 299, 449, 20, 212, 'Bantam', 1988, TRUE, TRUE);
