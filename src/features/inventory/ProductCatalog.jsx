import { useState } from "react";
import { useSelector } from "react-redux";
import EmptyState from "../../components/EmptyState";
import Grid from "../../components/Grid";
import SearchInput from "../../components/SearchInput";
import searchRecords from "../../lib/search";
import { selectProducts } from "./inventorySlice";
import { PRODUCT_SEARCH_FIELDS } from "./productFilters";

export default function ProductCatalog({ placeholder = "Search products...", renderProduct }) {
  const products = useSelector(selectProducts);
  const [query, setQuery] = useState("");
  const matches = searchRecords(products, query, PRODUCT_SEARCH_FIELDS);

  return (
    <div className="space-y-4">
      <SearchInput placeholder={placeholder} value={query} onChange={(event) => setQuery(event.target.value)} />
      <Grid columns={2}>
        {matches.map(renderProduct)}
        {matches.length === 0 && <EmptyState>No products found</EmptyState>}
      </Grid>
    </div>
  );
}
