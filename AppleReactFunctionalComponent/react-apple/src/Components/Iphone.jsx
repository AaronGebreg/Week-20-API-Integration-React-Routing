import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function Iphone() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3001/products")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.log("Error:", err));
  }, []);

  return (
    <section className="internal-page-wrapper">
      <div className="container">
        {products.map((product) => (
          <div
            key={product.product_id}
            className="row justify-content-center text-center"
          >
            <div className="col-12 mt-5">
              <div className="title-wraper font-weight-bold">
                {product.product_name}
              </div>
              <div className="brief-description">
                {product.product_brief_description}
              </div>
              <div className="starting-price">{`Starting at ${product.starting_price}`}</div>
              <div className="monthly-price">{product.price_range}</div>
              <div className="links-wrapper">
                <ul>
                  <li>
                    <Link to={`/iphone/${product.product_url}`}>
                      Learn more
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="iphone-image">
              <img src={product.product_img} alt={product.product_name} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Iphone;
