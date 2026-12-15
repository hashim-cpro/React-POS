import { useSelector } from "react-redux";
import { appConfig } from "../../../lib/appConfig";
import Alert from "../../components/Alert";
import SuggestField from "../../components/SuggestField";
import TextArea from "../../components/TextArea";
import TextField from "../../components/TextField";
import FieldInput from "../views/FieldInput";
import { selectCustomFields } from "../views/fieldsSlice";
import StockBadge from "./StockBadge";

const MONEY = { type: "number", min: "0", step: "0.01", numeric: true, prefix: appConfig.currencySymbol, required: true };
const COUNT = { type: "number", min: "0", step: "1", numeric: true, required: true };

export default function ProductFormFields({ product, form, focus }) {
  const customFields = useSelector(selectCustomFields).filter((entry) => entry.page === "inventory" && !entry.deletedAt && entry.type !== "formula");
  const { field, errors, suggested, categories, custom, setCustomValue } = form;
  const autofocus = (name) => (focus === name ? { "data-autofocus": "" } : {});
  return (
    <>
      {product && (
        <div>
          <StockBadge product={product} quiet />
        </div>
      )}
      {errors.length > 0 && (
        <Alert>
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </Alert>
      )}
      <TextField label="Name" required hint="Put the size at the end, like 5kg or 750ml." {...autofocus("name")} {...field("name")} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Cost" {...MONEY} {...field("purchaseRate")} />
        <TextField label="Price" hint={suggested.retail ? `Suggested ${suggested.retail}` : undefined} {...MONEY} {...autofocus("price")} {...field("retailPrice")} />
        <TextField label="Wholesale price" hint={suggested.wholesale ? `Suggested ${suggested.wholesale}` : undefined} {...MONEY} {...field("wholesalePrice")} />
        <TextField label="Wholesale from qty" {...COUNT} min="1" {...field("minWholesaleQty")} />
        <TextField label="In stock" {...COUNT} disabled={Boolean(product)} hint={product ? "Change stock with Adjust stock (Alt A)." : undefined} {...field("quantity")} />
        <TextField label="Reorder at" {...COUNT} {...field("minStockLevel")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <SuggestField label="Category" suggestions={categories} required {...field("category")} />
        <TextField label="Location" placeholder="Shelf, aisle…" {...field("location")} />
      </div>
      <TextField label="Barcode" inputMode="numeric" {...field("barcode")} />
      {customFields.map((entry) => (
        <FieldInput key={entry.id} field={entry} value={custom[entry.id]} onChange={(value) => setCustomValue(entry.id, value)} />
      ))}
      <TextField label="Description" as={TextArea} {...field("description")} />
      <TextField label="Picture link" type="url" placeholder="https://" {...field("image")} />
    </>
  );
}
