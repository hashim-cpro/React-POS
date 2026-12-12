import searchRecords from "../../lib/search";
import { stockStatus } from "./stock";

export const PRODUCT_SEARCH_FIELDS = ["name", "sku", "category"];

export const INITIAL_FILTERS = { query: "", category: "", stockStatus: "all", minPrice: "", maxPrice: "" };

const withinRange = (value, min, max) =>
  (min === "" || value >= Number(min)) && (max === "" || value <= Number(max));

export const filterProducts = (products, { query, category, stockStatus: status, minPrice, maxPrice }) =>
  searchRecords(products, query, PRODUCT_SEARCH_FIELDS).filter(
    (product) =>
      (!category || product.category === category) &&
      (status === "all" || stockStatus(product) === status) &&
      withinRange(product.retailPrice, minPrice, maxPrice)
  );
