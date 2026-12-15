import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowDownTrayIcon, DocumentArrowUpIcon } from "@heroicons/react/24/outline";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import { selectCustomFields } from "../views/fieldsSlice";
import { productAdded } from "../../data/inventory/commands";
import { downloadProductTemplate, parseProductFile } from "./productSpreadsheet";

export default function ImportProductsDialog({ onClose }) {
  const dispatch = useDispatch();
  const customFields = useSelector(selectCustomFields).filter((field) => field.page === "inventory" && !field.deletedAt);
  const [errors, setErrors] = useState([]);
  const [importedCount, setImportedCount] = useState(0);

  const importFile = async (file) => {
    try {
      const { products, errors: rowErrors } = await parseProductFile(file, customFields);
      products.forEach((product) => dispatch(productAdded(product)));
      setErrors(rowErrors);
      setImportedCount(products.length);
    } catch {
      setErrors(["Couldn't read that file. Check it matches the template and try again."]);
    }
  };

  return (
    <Dialog
      title="Import products"
      description="From an Excel file (.xlsx or .xls)"
      size="md"
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={onClose}>
          Done
        </Button>
      }
    >
      <Button icon={ArrowDownTrayIcon} onClick={downloadProductTemplate} className="self-start">
        Download template
      </Button>
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border-strong px-4 py-8 text-center hover:bg-accent-ghost focus-within:border-accent">
        <DocumentArrowUpIcon className="h-6 w-6 text-text-muted" aria-hidden="true" />
        <span className="font-sans text-label text-text">Choose a file</span>
        <span className="font-sans text-caption text-text-muted">Products are added to your inventory straight away. Columns named after your own fields fill them too.</span>
        <input
          type="file"
          accept=".xlsx,.xls"
          className="sr-only"
          onChange={(event) => event.target.files[0] && importFile(event.target.files[0])}
        />
      </label>
      {importedCount > 0 && <Alert tone="success">Imported {importedCount} products.</Alert>}
      {errors.length > 0 && (
        <Alert>
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </Alert>
      )}
    </Dialog>
  );
}
