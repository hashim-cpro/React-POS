import ReactBarcode from "react-barcode";

export default function Barcode({ value, width = 1.5, height = 40, fontSize = 12 }) {
  return <ReactBarcode value={value} width={width} height={height} fontSize={fontSize} />;
}
