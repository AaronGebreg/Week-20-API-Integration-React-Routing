const mysql = require("mysql2");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ✅ Use connection pool (better than single connection)
const db = mysql.createPool({
  host: "localhost",
  user: "myDBuser",
  password: "123456",
  database: "mydb",
});

// ================= INSTALL TABLES =================
app.get("/install", (req, res) => {
  const createUserTable = `
    CREATE TABLE IF NOT EXISTS UserTable (
      user_id INT AUTO_INCREMENT PRIMARY KEY,
      user_name VARCHAR(255) NOT NULL,
      user_password VARCHAR(255) NOT NULL
    )
  `;

  const createProducts = `
    CREATE TABLE IF NOT EXISTS Products (
      product_id INT AUTO_INCREMENT PRIMARY KEY,
      product_url VARCHAR(255) NOT NULL,
      product_name VARCHAR(255) NOT NULL
    )
  `;

  const createDescription = `
    CREATE TABLE IF NOT EXISTS ProductDescription (
      description_id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      product_brief_description VARCHAR(255) NOT NULL,
      product_description VARCHAR(1000) NOT NULL,
      product_img VARCHAR(255) NOT NULL,
      product_link VARCHAR(255) NOT NULL,
      FOREIGN KEY (product_id) REFERENCES Products(product_id) ON DELETE CASCADE
    )
  `;

  const createPrice = `
    CREATE TABLE IF NOT EXISTS ProductPrice (
      price_id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      starting_price VARCHAR(255) NOT NULL,
      price_range VARCHAR(255) NOT NULL,
      FOREIGN KEY (product_id) REFERENCES Products(product_id) ON DELETE CASCADE
    )
  `;

  const createOrders = `
    CREATE TABLE IF NOT EXISTS OrdersTable (
      order_id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      user_id INT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES Products(product_id),
      FOREIGN KEY (user_id) REFERENCES UserTable(user_id)
    )
  `;

  db.query(createUserTable);
  db.query(createProducts);
  db.query(createDescription);
  db.query(createPrice);
  db.query(createOrders);

  res.send("✅ Tables created successfully");
});

// ================= ADD PRODUCT =================
app.post("/add-product", async (req, res) => {
  const {
    product_name,
    product_url,
    product_brief_description,
    product_description,
    product_img,
    product_link,
    starting_price,
    price_range,
    user_name,
    user_password,
  } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(user_password, 10);

    db.getConnection((err, connection) => {
      if (err) return res.status(500).send(err);

      connection.beginTransaction((err) => {
        if (err) {
          connection.release();
          return res.status(500).send(err);
        }

        const insertProduct =
          "INSERT INTO Products (product_url, product_name) VALUES (?, ?)";

        connection.query(
          insertProduct,
          [product_url, product_name],
          (err, result) => {
            if (err) {
              return connection.rollback(() => {
                connection.release();
                res.status(500).send(err);
              });
            }

            const productId = result.insertId;

            const insertDescription = `
              INSERT INTO ProductDescription 
              (product_id, product_brief_description, product_description, product_img, product_link)
              VALUES (?, ?, ?, ?, ?)
            `;

            const insertPrice = `
              INSERT INTO ProductPrice 
              (product_id, starting_price, price_range)
              VALUES (?, ?, ?)
            `;

            const insertUser = `
              INSERT INTO UserTable (user_name, user_password)
              VALUES (?, ?)
            `;

            connection.query(
              insertDescription,
              [
                productId,
                product_brief_description,
                product_description,
                product_img,
                product_link,
              ],
              (err) => {
                if (err) {
                  return connection.rollback(() => {
                    connection.release();
                    res.status(500).send(err);
                  });
                }

                connection.query(
                  insertPrice,
                  [productId, starting_price, price_range],
                  (err) => {
                    if (err) {
                      return connection.rollback(() => {
                        connection.release();
                        res.status(500).send(err);
                      });
                    }

                    connection.query(
                      insertUser,
                      [user_name, hashedPassword],
                      (err) => {
                        if (err) {
                          return connection.rollback(() => {
                            connection.release();
                            res.status(500).send(err);
                          });
                        }

                        connection.commit((err) => {
                          connection.release();
                          if (err) {
                            return res.status(500).send(err);
                          }
                          res.send("✅ Product added successfully");
                        });
                      },
                    );
                  },
                );
              },
            );
          },
        );
      });
    });
  } catch (error) {
    res.status(500).send(error);
  }
});

// ================= GET ALL PRODUCTS =================
app.get("/products", (req, res) => {
  const query = `
    SELECT 
      p.product_id,
      p.product_name,
      p.product_url,
      d.product_brief_description,
      d.product_description,
      d.product_img,
      d.product_link,
      pr.starting_price,
      pr.price_range
    FROM Products p
    LEFT JOIN ProductDescription d ON p.product_id = d.product_id
    LEFT JOIN ProductPrice pr ON p.product_id = pr.product_id
  `;

  db.query(query, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// ================= GET SINGLE PRODUCT =================
app.get("/products/:url", (req, res) => {
  const query = `
    SELECT * FROM Products 
    JOIN ProductDescription ON Products.product_id = ProductDescription.product_id 
    JOIN ProductPrice ON Products.product_id = ProductPrice.product_id 
    WHERE Products.product_url = ?
  `;

  db.query(query, [req.params.url], (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// ================= START SERVER =================
app.listen(3001, () => {
  console.log("🚀 Server running on http://localhost:3001");
});
