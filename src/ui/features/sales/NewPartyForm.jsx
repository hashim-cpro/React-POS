import Select from "../../components/Select";
import TextField from "../../components/TextField";
import { PRICE_LISTS } from "./priceLists";
import TERMS from "./terms";

export default function NewPartyForm({ field, wholesale }) {
  return (
    <>
      <TextField label="Name" required data-autofocus {...field("name")} />
      <TextField label="Phone" type="tel" {...field("phone")} />
      {wholesale && (
        <div className="grid grid-cols-3 gap-3">
          <TextField label="Discount" type="number" min="0" max="100" step="0.5" numeric suffix="%" {...field("discount")} />
          <TextField label="Terms" as={Select} options={TERMS} {...field("termsDays")} />
          <TextField label="Price list" as={Select} options={PRICE_LISTS} {...field("priceList")} />
        </div>
      )}
    </>
  );
}
