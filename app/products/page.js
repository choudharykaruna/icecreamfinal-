"use client";

import { useEffect, useState } from "react";
import Head from "next/head";
import "./products.css";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE;

export default function ProductPage() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [allLoaded, setAllLoaded] = useState(false);
  const [deals, setDeals] = useState([]);
  const [alsoLooking, setAlsoLooking] = useState([]);

  const limit = 8;

  useEffect(() => {
    loadDeals();
    loadProducts();
    loadAlsoLooking();
    const interval = setInterval(() => {
      const dealsEl = document.getElementById("dealsScroll");
      if (dealsEl.scrollLeft >= dealsEl.scrollWidth / 2) {
        dealsEl.scrollLeft = 0;
      } else {
        dealsEl.scrollBy({ left: 1, behavior: "smooth" });
      }
    }, 20);
    return () => clearInterval(interval);
  }, []);

  const loadDeals = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/deals`);
      const data = await res.json();
      setDeals(data);
    } catch (err) {
      console.error("Deals load failed", err);
    }
  };

  // const loadProducts = async () => {
  //   if (loading || allLoaded) return;
  //   setLoading(true);
  //   try {
  //     // Dummy Data for now
  //     const dummyProducts = [
  //       {
  //         _id: "1",
  //         name: "Kulfi Stick Mango",
  //         price: 30,
  //         description: "Delicious mango flavored kulfi stick.",
  //         imageUrl: "/images/kulfi-mango.jpg",
  //         category: "Stick",
  //         stock: 10,
  //         trending: true,
  //       },
  //       {
  //         _id: "2",
  //         name: "Kulfi Bowl Kesar",
  //         price: 50,
  //         description: "Rich kesar bowl kulfi for royal cravings.",
  //         imageUrl: "/images/kulfi-kesar.jpg",
  //         category: "Bowl",
  //         stock: 15,
  //         trending: true,
  //       },
  //       {
  //         _id: "3",
  //         name: "Kulfi Sandwich Chocolate",
  //         price: 40,
  //         description: "Creamy chocolate kulfi between cookies.",
  //         imageUrl: "/images/kulfi-sandwich.jpg",
  //         category: "Sandwich",
  //         stock: 0,
  //         trending: false,
  //       },
  //     ];

  //     setProducts(dummyProducts);
  //     setAllLoaded(true);
  //   } catch (err) {
  //     console.error("Product load failed", err);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const loadProducts = async () => {
    if (loading || allLoaded) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/products`);
      const data = await res.json();

      if (!data || data.length === 0) {
        setAllLoaded(true);
      } else {
        setProducts((prev) => (page === 1 ? data : [...prev, ...data]));
        setPage((prev) => prev + 1);
      }
    } catch (err) {
      console.error("Products load failed", err);
    } finally {
      setLoading(false);
    }
  };

  const loadAlsoLooking = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/products/people-also-looking-for`
      );
      const data = await res.json();
      setAlsoLooking(data);
    } catch (err) {
      console.error("Also Looking load failed", err);
    }
  };

  return (
    <>
      <Head>
        <title>KulfiWala | Ice Cream Delights</title>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"
        />
      </Head>

      {/* Deals Section */}
      <div id="dealsScroll" className="deals-section-scroll">
        <div className="deals-section">
          {deals.map((deal, idx) => (
            <div>
              <div key={idx} className="ad-card">
                <img
                  src={`${API_BASE_URL}${deal.image}`}
                  alt={`Deal ${idx + 1}`}
                />
              </div>

              <h3>{deal.title}</h3>
              <p>{deal.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="category-sticky-wrapper">
        <ul className="categories">
          <li>
            <a href="#stick" className="category-card">
              Stick Ice Cream
            </a>
          </li>
          <li>
            <a href="#bowl" className="category-card">
              Bowl Ice Cream
            </a>
          </li>
          <li>
            <a href="#sandwich" className="category-card">
              Sandwich Ice Cream
            </a>
          </li>
        </ul>
      </div>

      {/* Latest Maal */}
      <h2 className="section-title">Latest Maal</h2>
      <div className="products">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      {/* Trending Products */}
      <h2 className="section-title">🔥 Trending Products</h2>
      <div className="products trending-grid">
        {products
          .filter((product) => product.trending)
          .map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
      </div>

      {/* 🍦 Browse by Type */}
      <h2 className="section-title">🍦 Browse by Type</h2>
      <div className="browse-type-grid">
        {/* Stick Section */}
        <div className="browse-section" id="stick">
          <h4>Stick Ice Cream</h4>
          <div className="product-list">
            {products.map((x, i) => {
              if (x.category == "Stick") {
                return (
                  <ProductCard
                    product={x}
                  />
                );
              } else {
              }
            })}
          </div>
        </div>

        {/* Bowl Section */}
        <div className="browse-section" id="bowl">
          <h4>Bowl Ice Cream</h4>
          <div className="product-list">
            {products.map((x, i) => {
              if (x.category == "Bowl") {
                return (
                  <ProductCard
                    product={x}
                  />
                );
              } else {
              }
            })}
          </div>
        </div>

        {/* Sandwich Section */}
        <div className="browse-section" id="sandwich">
          <h4>Sandwich Ice Cream</h4>
          <div className="product-list">
            {products.map((x, i) => {
              if (x.category == "Sandwich") {
                return (
                  <ProductCard
                    product={x}
                  />
                );
              } else {
              }
            })}
          </div>
        </div>
      </div>

      {/* Also Looking */}
      <h2 className="section-title">People Are Also Looking For</h2>
      <div className="also-grid">
        {alsoLooking.map((item, idx) => (
          <a
            href={`/product/${item.productId}`}
            key={idx}
            className="also-card"
          >
            <img src={`${API_BASE_URL}${item.imageUrl}`} alt={item.name} />
            <h4>{item.name}</h4>
          </a>
        ))}
      </div>

      {loading && (
        <div
          id="loading-spinner"
          style={{ textAlign: "center", margin: "1rem" }}
        >
          <i className="fa fa-spinner fa-spin" /> Loading more...
        </div>
      )}
    </>
  );
}

const addToCart = (product) => {
  // Get existing cart from localStorage
  const existingCartString = localStorage.getItem("kulfiwala_cart_3765376");
  let existingCart = existingCartString ? JSON.parse(existingCartString) : [];

  // Check if product already exists in cart
  const existingProductIndex = existingCart.findIndex(
    (item) => item._id === product._id
  );

  if (existingProductIndex !== -1) {
    // Product exists, increment quantity
    existingCart[existingProductIndex].quantity =
      (existingCart[existingProductIndex].quantity || 1) + 1;
    console.log(
      `Incremented quantity for ${product.name} to ${existingCart[existingProductIndex].quantity}`
    );
  } else {
    // Product doesn't exist, add it with quantity 1
    const productWithQuantity = {
      ...product,
      quantity: 1,
    };
    existingCart.push(productWithQuantity);
    console.log(`Added new product ${product.name} to cart`);
  }

  // Save updated cart back to localStorage
  localStorage.setItem("kulfiwala_cart_3765376", JSON.stringify(existingCart));

  // Optional: Show success message
  alert(`${product.name} added to cart!`);

  // Redirect to cart page
  window.location.href = "/cart";
};

function ProductCard({ product }) {
  const { _id, name, price, description, imageUrl, category, stock } = product;

  return (
    <div className={`product-card${stock === 0 ? " out-of-stock" : ""}`}>
      <a href={`/productdetails?id=${_id}`} className="card-body">
        <img
          src={
            imageUrl.startsWith("http")
              ? imageUrl
              : `${API_BASE_URL}${imageUrl}`
          }
          alt={name}
        />
        <h4>{name}</h4>
        <p>
          <strong>Price:</strong> ₹{price}
        </p>
        <p>{description}</p>
        <p>
          <i className="fa fa-tag" /> {category || "General"}
        </p>
      </a>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {stock > 0 ? (
          <button
            className="buy-btn"
            style={{ marginLeft: "20px" }}
            onClick={() => addToCart(product)}
          >
            Add to Cart
          </button>
        ) : (
          <span style={{ color: "red", fontWeight: "bold" }}>Out of Stock</span>
        )}

        <button className="fav-btn">
          <i className="fa fa-heart" style={{ color: "#ccc" }}></i>
        </button>
      </div>
    </div>
  );
}
