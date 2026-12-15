import { useDispatch, useSelector } from "react-redux";
import Select from "../../components/Select";
import TextField from "../../components/TextField";
import { priceListChanged, selectCart, termsChanged } from "./cartSlice";
import PartyField from "./PartyField";
import { PRICE_LISTS } from "./priceLists";
import TERMS from "./terms";

export default function WholesaleTerms({ onPickParty }) {
  const dispatch = useDispatch();
  const { priceList, termsDays } = useSelector(selectCart);
  return (
    <div className="grid gap-3 @md:grid-cols-[2fr_1fr_1fr]">
      <PartyField onOpen={onPickParty} />
      <TextField label="Price list" as={Select} options={PRICE_LISTS} value={priceList} onChange={(event) => dispatch(priceListChanged(event.target.value))} />
      <TextField label="Terms" as={Select} options={TERMS} value={String(termsDays)} onChange={(event) => dispatch(termsChanged(Number(event.target.value)))} />
    </div>
  );
}
