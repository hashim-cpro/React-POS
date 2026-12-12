import ReactBarcode from "react-barcode";
import useActiveTheme from "../theme/useActiveTheme";

export default function Barcode({ value, height = 40, width = 1.5, fontSize = 12 }) {
  const { color } = useActiveTheme();
  return (
    <ReactBarcode
      value={value}
      height={height}
      width={width}
      fontSize={fontSize}
      lineColor={color.ink}
      background={color.paper}
    />
  );
}
