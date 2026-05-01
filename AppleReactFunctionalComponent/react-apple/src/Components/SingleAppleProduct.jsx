import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

function SingleAppleProduct() {
  const [product, setProduct] = useState([]);
  const { pid } = useParams(); // This 'pid' must match the path in App.js

  useEffect(() => {
    fetch(`http://localhost:3001/iphones/${pid}`)
      .then((res) => res.json())
      .then((data) => setProduct(data.products))
      .catch((err) => console.log("Error:", err));
  }, [pid]);

  return (
    <div className="single-product-wrapper mt-5">
      {product.map((item) => (
        <div key={item.product_id} className="text-center">
          <h1>{item.product_name}</h1>
          <img
            src={item.product_img}
            alt={item.product_name}
            style={{ width: "300px" }}
          />
          <p className="mt-3">{item.product_description}</p>
        </div>
      ))}
    </div>
  );
}

export default SingleAppleProduct;
