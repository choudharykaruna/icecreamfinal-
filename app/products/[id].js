import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const products = [
    {
        _id: "1",
        name: "Mango Kulfi",
        price: 50,
        description: "Mango ras",
        imageUrl: "/images/mango-kulfi.jpg",
        category: "stick",
        stock: 7,
        nutrition: { calories: 120, fat: 8, sugar: 13, type: "veg" },
        vendor: "vendor1",
    },
    {
        _id: "2",
        name: "Dry Fruits Kulfi",
        price: 60,
        description: "Dry fruits kulfi",
        imageUrl: "/images/dry.jpg",
        category: "stick",
        stock: 10,
        nutrition: { calories: 130, fat: 10, sugar: 14, type: "veg" },
        vendor: "vendor1",
    },
    {
        _id: "3",
        name: "Mava Kulfi",
        price: 55,
        description: "Delicious mava kulfi",
        imageUrl: "/images/mava.jpg",
        category: "stick",
        stock: 8,
        nutrition: { calories: 125, fat: 9, sugar: 12, type: "veg" },
        vendor: "vendor2",
    },
];

export default function ProductPage() {
    const router = useRouter();
    const { id } = router.query;
    const [product, setProduct] = useState(null);

    useEffect(() => {
        if (id) {
            const found = products.find((p) => p._id === id);
            setProduct(found || null);
        }
    }, [id]);

    if (!product) return <p style={{ textAlign: "center" }}>Product not found</p>;

    const similarProducts = products.filter(
        (p) => p.category === product.category && p._id !== product._id
    );

    return (
        <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
            {/* Product Section */}
            <div
                style={{
                    maxWidth: "900px",
                    margin: "0 auto",
                    background: "#fff",
                    padding: "2rem",
                    borderRadius: "10px",
                }}
            >
                <img
                    src={product.imageUrl}
                    alt={product.name}
                    style={{ width: "300px", borderRadius: "10px" }}
                />
                <h1 style={{ marginTop: "1rem" }}>{product.name}</h1>
                <p style={{ fontWeight: "bold", color: "green" }}>₹{product.price}</p>
                <p>
                    <strong>Category:</strong> {product.category}
                </p>
                <p>
                    <strong>In Stock:</strong> {product.stock}
                </p>
                <p>
                    <strong>Description:</strong> {product.description}
                </p>

                <div style={{ margin: "1rem 0" }}>
                    <button
                        style={{
                            marginRight: "1rem",
                            backgroundColor: "orange",
                            border: "none",
                            padding: "10px 20px",
                            color: "white",
                            borderRadius: "5px",
                            cursor: "pointer",
                        }}
                    >
                        Add to Cart
                    </button>
                    <button
                        style={{
                            backgroundColor: "gold",
                            border: "none",
                            padding: "10px 20px",
                            color: "black",
                            borderRadius: "5px",
                            cursor: "pointer",
                        }}
                    >
                        Buy Now
                    </button>
                </div>

                {/* Nutrition */}
                <h3>Nutritional Information</h3>
                <ul style={{ listStyle: "none", paddingLeft: 0 }}>
                    <li>Calories: {product.nutrition.calories}</li>
                    <li>Fat: {product.nutrition.fat}</li>
                    <li>Sugar: {product.nutrition.sugar}</li>
                    <li>{product.nutrition.type}</li>
                </ul>

                {/* Reviews */}
                <h3>Customer Reviews</h3>
                <textarea
                    placeholder="Write your review here..."
                    rows="4"
                    style={{ width: "100%", padding: "0.5rem", marginBottom: "1rem" }}
                ></textarea>
                <div>
                    <label>Rating: </label>
                    <select>
                        <option>★★★★★</option>
                        <option>★★★★☆</option>
                        <option>★★★☆☆</option>
                        <option>★★☆☆☆</option>
                        <option>★☆☆☆☆</option>
                    </select>
                </div>
                <button
                    style={{
                        marginTop: "0.5rem",
                        backgroundColor: "gold",
                        padding: "0.5rem 1rem",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer",
                    }}
                >
                    Submit Review
                </button>

                {/* Vendor Info */}
                <h3 style={{ marginTop: "2rem" }}>Vendor</h3>
                <p>{product.vendor}</p>
                <a href="#" style={{ color: "blue" }}>
                    View all products from this vendor
                </a>
            </div>

            {/* Similar Products Section */}
            <div style={{ maxWidth: "900px", margin: "2rem auto" }}>
                <h2>Similar Products</h2>
                <div
                    style={{
                        display: "flex",
                        gap: "1rem",
                        flexWrap: "wrap",
                        justifyContent: "flex-start",
                    }}
                >
                    {similarProducts.map((prod) => (
                        <a
                            key={prod._id}
                            href={`/product/${prod._id}`}
                            style={{
                                border: "1px solid #f1e9c9",
                                padding: "1rem",
                                width: "200px",
                                borderRadius: "10px",
                                background: "#fff9e9",
                                textDecoration: "none",
                                color: "black",
                                textAlign: "center",
                            }}
                        >
                            <img
                                src={prod.imageUrl}
                                alt={prod.name}
                                style={{ width: "100%", borderRadius: "8px" }}
                            />
                            <h4 style={{ marginTop: "0.5rem" }}>{prod.name}</h4>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
}
