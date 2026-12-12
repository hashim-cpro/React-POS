import { ArrowsUpDownIcon } from "@heroicons/react/24/outline";
import { Body, Cell, Header, HeaderRow, Row, Table } from "@table-library/react-table-library/table";
import { HeaderCellSort, useSort } from "@table-library/react-table-library/sort";
import { useTheme } from "@table-library/react-table-library/theme";
import placeholderImage from "../../assets/placeholder-img.svg";
import { formatMoney } from "../../lib/format";
import { themeColor } from "../../theme/tokens";
import { needsRestock } from "./stock";

const TABLE_THEME = {
  Table: "--data-table-library_grid-template-columns: 30% 15% 10% 5% 10% 10% 10% 10%;",
  HeaderRow: `background-color: ${themeColor("bg-tertiary")}; color: ${themeColor("text-secondary")}; font-weight: bold;`,
  HeaderCell: `border-right: 2px solid ${themeColor("border-color")}; padding: 0.75rem;`,
  Row: `background-color: ${themeColor("bg-secondary")}; color: ${themeColor("text-primary")}; &:hover { background-color: ${themeColor("bg-tertiary")}; cursor: pointer; }`,
  Cell: `padding: 0.75rem; border-bottom: 2px solid ${themeColor("border-color")};`,
};

const RESIZE = { resizerHighlight: themeColor("border-color") };

const byText = (read) => (array) => array.sort((a, b) => (read(a) || "").localeCompare(read(b) || ""));
const byNumber = (read) => (array) => array.sort((a, b) => read(a) - read(b));

const SKU_PATTERN = /^([A-Za-z]+)(\d+)$/;
const bySku = (array) =>
  array.sort((a, b) => {
    const matchA = a.sku.match(SKU_PATTERN);
    const matchB = b.sku.match(SKU_PATTERN);
    if (!matchA || !matchB) return a.sku.localeCompare(b.sku);
    return matchA[1] === matchB[1] ? parseInt(matchA[2], 10) - parseInt(matchB[2], 10) : matchA[1].localeCompare(matchB[1]);
  });

const COLUMNS = [
  { sortKey: "NAME", label: "Name", sort: byText((p) => p.name) },
  { sortKey: "CATEGORY", label: "Category", sort: byText((p) => p.category) },
  { sortKey: "SKU", label: "SKU", sort: bySku },
  { sortKey: "QUANTITY", label: "Stock", sort: byNumber((p) => p.quantity) },
  { sortKey: "LOCATION", label: "Location", sort: byText((p) => p.location) },
  { sortKey: "PURCHASE", label: "Purchase Price", sort: byNumber((p) => p.purchaseRate) },
  { sortKey: "WHOLESALE", label: "Wholesale Price", sort: byNumber((p) => p.wholesalePrice) },
  { sortKey: "RETAIL", label: "Retail Price", sort: byNumber((p) => p.retailPrice), resizable: false },
];

const SORT_OPTIONS = {
  sortIcon: {
    margin: "0px",
    iconDefault: <ArrowsUpDownIcon className="h-4 w-4" />,
    iconUp: <p>↑</p>,
    iconDown: <p>↓</p>,
  },
  sortFns: Object.fromEntries(COLUMNS.map(({ sortKey, sort }) => [sortKey, sort])),
};

const IGNORE_SORT_CHANGE = { onChange: () => {} };

export default function ProductTable({ products, onEdit }) {
  const data = { nodes: products };
  const theme = useTheme(TABLE_THEME);
  const sort = useSort(data, IGNORE_SORT_CHANGE, SORT_OPTIONS);

  return (
    <div className="overflow-auto shadow ring-1 ring-overlay/5 rounded-lg" style={{ height: "700px" }}>
      <Table data={data} theme={theme} layout={{ custom: true, horizontalScroll: true, fixedHeader: false }} sort={sort}>
        {(tableList) => (
          <>
            <Header>
              <HeaderRow>
                {COLUMNS.map(({ sortKey, label, resizable = true }) => (
                  <HeaderCellSort key={sortKey} resize={resizable ? RESIZE : undefined} sortKey={sortKey}>
                    {label}
                  </HeaderCellSort>
                ))}
              </HeaderRow>
            </Header>
            <Body>
              {tableList.length === 0 && (
                <Row>
                  <Cell colSpan={8}>
                    <span className="text-center py-4 text-text-secondary">No products found</span>
                  </Cell>
                </Row>
              )}
              {tableList.map((product) => (
                <Row key={product.id} item={product} onClick={() => onEdit(product)}>
                  <Cell>
                    <span className="flex items-center">
                      <img className="h-10 w-10 rounded-sm object-cover mr-2" src={product.image || placeholderImage} alt={product.name} />
                      <span>
                        <span className="font-medium">{product.name}</span>
                      </span>
                    </span>
                  </Cell>
                  <Cell>{product.category}</Cell>
                  <Cell>{product.sku}</Cell>
                  <Cell>
                    <span className={needsRestock(product) ? "text-error" : ""}>{product.quantity}</span>
                  </Cell>
                  <Cell>{product.location}</Cell>
                  <Cell>{formatMoney(product.purchaseRate)}</Cell>
                  <Cell>{formatMoney(product.wholesalePrice)}</Cell>
                  <Cell>{formatMoney(product.retailPrice)}</Cell>
                </Row>
              ))}
            </Body>
          </>
        )}
      </Table>
    </div>
  );
}
