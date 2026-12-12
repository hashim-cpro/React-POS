import searchRecords from "../../lib/search";
import { stockStatus } from "./stock";

export const PRODUCT_SEARCH_FIELDS = ["name", "sku", "category"];

export const INITIAL_FILTERS = { query: "", category: "", stock: "all", minPrice: "", maxPrice: "" };

const withinRange = (value, min, max) =>
  (min === "" || value >= Number(min)) && (max === "" || value <= Number(max));

export const filterProducts = (products, { query, category, stock, minPrice, maxPrice }) =>
  searchRecords(products, query, PRODUCT_SEARCH_FIELDS).filter(
    (product) =>
      (!category || product.category === category) &&
      (stock === "all" || stockStatus(product) === stock) &&
      withinRange(product.retailPrice, minPrice, maxPrice)
  );
