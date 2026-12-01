function ProductCard({ product, addToCart }) {
  return (
    <div className="product-card">

      <img
        src={product.image_url}
        alt={product.name}
      />

      <h3>{product.name}</h3>

      <p>{product.description}</p>

      <h3>₹{product.price}</h3>

      <p>Category: {product.category}</p>

      <p>Stock: {product.stock}</p>

      <button onClick={() => addToCart(product)}>
        Add to Cart 🛒
      </button>

    </div>
  );
}

export default ProductCard;