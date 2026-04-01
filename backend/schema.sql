CREATE DATABASE IF NOT EXISTS task_01_ecommerce_listing;
USE task_01_ecommerce_listing;

CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  image TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL
);

TRUNCATE TABLE products;

INSERT INTO products (name, image, price) VALUES
('Galaxy Buds Pro', 'https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?w=500', 199.99),
('Galaxy Watch 6', 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500', 349.00),
('Galaxy Tab S9', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500', 799.00);
