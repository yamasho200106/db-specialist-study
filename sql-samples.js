const SQL_SETUP = `
PRAGMA foreign_keys = ON;
CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customer(id),
  ordered_on TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('paid','cancelled'))
);
CREATE TABLE line (
  order_id INTEGER NOT NULL REFERENCES orders(id),
  line_no INTEGER NOT NULL,
  sku TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  PRIMARY KEY (order_id,line_no)
);
CREATE TABLE payment (
  payment_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  amount INTEGER NOT NULL CHECK (amount > 0)
);
INSERT INTO customer VALUES (1,'青木'),(2,'石井'),(3,'上田');
INSERT INTO orders VALUES (11,1,'2026-12-01','paid'),(12,1,'2026-12-02','cancelled'),
  (13,2,'2026-12-02','paid'),(14,NULL,'2026-12-02','paid');
INSERT INTO line VALUES (11,1,'A',2,500),(11,2,'B',1,800),(12,1,'B',2,800),
  (13,1,'A',1,550),(14,1,'A',1,550);
INSERT INTO payment VALUES (1,11,1000),(2,11,800),(3,13,550),(4,14,550);
`;
