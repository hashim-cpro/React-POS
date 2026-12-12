import { useState } from "react";
import { useDispatch } from "react-redux";
import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Text from "../../components/Text";
import useAsync from "../../hooks/useAsync";
import { productAdded } from "./inventorySlice";
import { downloadProductTemplate, parseProductFile } from "./productSpreadsheet";

export default function ImportProductsModal({ onClose }) {
  const dispatch = useDispatch();
  const [result, setResult] = useState(null);
  const { run, error } = useAsync(async (file) => {
    const parsed = await parseProductFile(file);
    parsed.products.forEach((product) => dispatch(productAdded(product)));
    setResult(parsed);
  });

  return (
    <Modal title="Import Inventory from Excel" onClose={onClose}>
      <div className="space-y-4">
        <div className="space-y-2">
          <Button variant="secondary" icon={ArrowDownTrayIcon} block onClick={downloadProductTemplate}>
            Download Template
          </Button>
          <Text variant="muted">Use this template for the correct data format</Text>
        </div>

        <label className="block cursor-pointer space-y-2 rounded-card border-2 border-dashed border-border p-6 text-center hover:border-primary">
          <input
            type="file"
            accept=".xlsx,.xls"
            className="w-full text-sm"
            onChange={(event) => event.target.files[0] && run(event.target.files[0])}
          />
          <Text variant="muted">Upload your Excel file (.xlsx or .xls)</Text>
        </label>

        {error && <Alert>Failed to read the file. Please check the format.</Alert>}
        {result?.errors.length > 0 && <Alert>{`Import completed with errors:\n${result.errors.join("\n")}`}</Alert>}
        {result?.products.length > 0 && (
          <Alert tone="success">Successfully imported {result.products.length} products</Alert>
        )}

        <div className="flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  );
}
