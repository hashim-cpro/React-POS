import { useSelector } from "react-redux";
import { favouriteShortcuts } from "../../app/shortcuts";
import useShortcut from "../../hooks/useShortcut";
import ProductGrid from "../inventory/ProductGrid";
import ProductTile from "../inventory/ProductTile";
import { selectFavourites } from "./favouriteProducts";

export default function Favourites({ priceOf, onPick, enabled = true }) {
  const favourites = useSelector(selectFavourites);

  useShortcut(favouriteShortcuts, (_, combo) => {
    const product = favourites[favouriteShortcuts.indexOf(combo)];
    if (product) onPick(product);
  }, { enabled });

  return (
    <ProductGrid
      products={favourites}
      emptyMessage="Add products in Inventory to start selling."
      renderTile={(product, index) => (
        <ProductTile key={product.id} product={product} price={priceOf(product)} shortcut={favouriteShortcuts[index]} onSelect={onPick} />
      )}
    />
  );
}
