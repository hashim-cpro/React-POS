import { useState } from "react";
import { useDispatch } from "react-redux";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import { productAdded } from "./inventorySlice";
import { downloadProductTemplate, parseProductFile } from "./productSpreadsheet";

export default function ImportProductsModal({ onClose }) {
  const dispatch = useDispatch();
  const [error, setError] = useState("");
  const [importedCount, setImportedCount] = useState(0);

  const importFile = async (file) => {
    try {
      const { products, errors } = await parseProductFile(file);
      products.forEach((product) => dispatch(productAdded(product)));
      if (errors.length) setError(`Import completed with errors:\n${errors.join("\n")}`);
      setImportedCount(products.length);
    } catch {
      setError("Failed to parse Excel file. Please check the format.\n");
    }
  };

  return (
    <Modal title="Import Inventory from Excel" frameClassName="p-4" className="p-8 max-w-lg" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <Button variant="secondary" className="w-full" onClick={downloadProductTemplate}>
            Download Template
          </Button>
          <p className="text-sm text-text-secondary mt-2">Use this template for the correct data format</p>
        </div>

        <div className="border-2 border-dashed border-border-color rounded-lg p-6">
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(event) => event.target.files[0] && importFile(event.target.files[0])}
            className="w-full"
          />
          <p className="text-sm text-text-secondary mt-2">Upload your Excel file (.xlsx or .xls)</p>
        </div>

        {error && <Alert className="p-4 rounded-md whitespace-pre-line">{error}</Alert>}
        {importedCount > 0 && (
          <Alert tone="success" className="p-4 rounded-md">
            Successfully imported {importedCount} products
          </Alert>
        )}

        <div className="flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  );
}
