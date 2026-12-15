SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS lotus_rosse
  CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE lotus_rosse;

DROP TABLE IF EXISTS pedido_items;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS categorias;

CREATE TABLE categorias (
  id     VARCHAR(30) NOT NULL PRIMARY KEY,   
  nombre VARCHAR(40) NOT NULL,
  emoji  VARCHAR(10) NOT NULL
);

CREATE TABLE productos (
  id          INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(40)  NOT NULL,
  categoria   VARCHAR(30)  NOT NULL,
  precio      INT          NOT NULL,
  descripcion VARCHAR(100) NOT NULL DEFAULT '',
  imagen      VARCHAR(100) NOT NULL DEFAULT '',
  UNIQUE KEY nombre_por_categoria (nombre, categoria),   
  CONSTRAINT fk_producto_categoria FOREIGN KEY (categoria) REFERENCES categorias (id)
);

CREATE TABLE pedidos (
  numero   INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  fecha    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  nombre   VARCHAR(60) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  sucursal VARCHAR(40) NOT NULL,
  total    INT         NOT NULL
);

CREATE TABLE pedido_items (
  id              INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  pedido          INT         NOT NULL,
  producto_nombre VARCHAR(40) NOT NULL,
  precio          INT         NOT NULL,
  cantidad        INT         NOT NULL,
  CONSTRAINT fk_item_pedido FOREIGN KEY (pedido) REFERENCES pedidos (numero) ON DELETE CASCADE
);

INSERT INTO categorias (id, nombre, emoji) VALUES
  ('bebidas-calientes', 'Bebidas calientes', '☕'),
  ('bebidas-frias', 'Bebidas frías', '🧊'),
  ('postres-dulces', 'Postres dulces', '🍰'),
  ('postres-salados', 'Snacks salados', '🥪');

INSERT INTO productos (id, nombre, categoria, precio, descripcion, imagen) VALUES
  (1, 'Americano', 'bebidas-calientes', 3000, '', 'img/c1.png'),
  (2, 'Matcha', 'bebidas-calientes', 5000, '', 'img/c2.png'),
  (3, 'Latte', 'bebidas-calientes', 3500, '', 'img/c3.png'),
  (4, 'Café de frutilla', 'bebidas-calientes', 3800, '', 'img/c4.png'),
  (5, 'Té de frutilla', 'bebidas-calientes', 2000, '', 'img/c5.png'),
  (6, 'Té negro', 'bebidas-calientes', 1500, '', 'img/c6.png'),
  (7, 'Té verde', 'bebidas-calientes', 1800, '', 'img/c7.png'),
  (8, 'Chocolate', 'bebidas-calientes', 3000, '', 'img/c8.png'),
  (9, 'Capuchino', 'bebidas-calientes', 4000, '', 'img/c9.png'),
  (10, 'Batido', 'bebidas-frias', 4000, '', 'img/f1.png'),
  (11, 'Licuado', 'bebidas-frias', 3000, '', 'img/f2.png'),
  (12, 'Té frío', 'bebidas-frias', 1500, '', 'img/f3.png'),
  (13, 'Latte helado', 'bebidas-frias', 2800, '', 'img/f4.png'),
  (14, 'Frappé de café', 'bebidas-frias', 3000, '', 'img/f5.png'),
  (15, 'Americano helado', 'bebidas-frias', 2000, '', 'img/f6.png'),
  (16, 'Smoothie de frutilla', 'bebidas-frias', 4000, '', 'img/f7.png'),
  (17, 'Matcha frío', 'bebidas-frias', 5000, '', 'img/f8.png'),
  (18, 'Bebida de fresa', 'bebidas-frias', 2000, '', 'img/f9.png'),
  (19, 'Macarons', 'postres-dulces', 2000, 'Relleno de pistacho o de frutilla.', 'img/d9.png'),
  (20, 'Croissant', 'postres-dulces', 1500, 'Con chocolate o con frutos rojos.', 'img/d8.png'),
  (21, 'Palmeritas', 'postres-dulces', 1600, 'Con azúcar o con baño de chocolate.', 'img/d7.png'),
  (22, 'Galletitas de chocolate', 'postres-dulces', 2000, 'Con chips de chocolate o con relleno de chocolate.', 'img/d6.png'),
  (23, 'Panqueques', 'postres-dulces', 1500, 'Con nutella y banana o con miel y arándanos.', 'img/d5.png'),
  (24, 'Galletitas glaseadas', 'postres-dulces', 1600, 'Con glaseado de azúcar o de buttercream.', 'img/d4.png'),
  (25, 'Croissant rellenos', 'postres-dulces', 2000, 'Con arándanos y banana o con frambuesa y banana.', 'img/d3.png'),
  (26, 'Wafles', 'postres-dulces', 1500, 'Con miel, arándanos y frutos secos o con dulce de leche y banana.', 'img/d2.png'),
  (27, 'Pepitas', 'postres-dulces', 1600, 'Rellena de membrillo.', 'img/d1.png'),
  (28, 'Medialuna', 'postres-salados', 1800, 'Rellena de jamón y queso o de salame y queso.', 'img/s1.png'),
  (29, 'Croissant clásico', 'postres-salados', 1900, 'Jamón, queso, tomate y lechuga o salame, queso, tomate y palta.', 'img/s2.png'),
  (30, 'Croissant gourmet', 'postres-salados', 1600, 'Pavo, queso, tomate, huevo y lechuga o palta, queso, tomate, huevo y rúcula.', 'img/s3.png'),
  (31, 'Bagel', 'postres-salados', 1600, 'Queso, tocino y huevo o jamón, huevo y queso crema.', 'img/s4.png'),
  (32, 'Sanguche', 'postres-salados', 1600, 'Pavo, queso, tomate, huevo y lechuga o jamón, queso, palta, huevo y rúcula.', 'img/s5.png'),
  (33, 'Tostadas', 'postres-salados', 1600, 'Con huevo, jamón y palta o con pavo, queso y rúcula.', 'img/s6.png'),
  (34, 'Pan', 'postres-salados', 1600, '', 'img/s7.png'),
  (35, 'Sanguche de miga', 'postres-salados', 1600, 'Lechuga y queso o jamón y queso.', 'img/s8.png'),
  (36, 'Chipita', 'postres-salados', 1600, '', 'img/s9.png');
