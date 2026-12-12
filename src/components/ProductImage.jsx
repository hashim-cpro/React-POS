export default function ProductImage({ product, fallback, className }) {
  return <img src={product.image || fallback} alt={product.name} className={className} />;
}
