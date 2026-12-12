import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Label from "../../components/Label";
import Select from "../../components/Select";
import { categoryAdded, selectExpenseCategories } from "./expensesSlice";

export default function ExpenseCategoryField({ value, onChange }) {
  const dispatch = useDispatch();
  const categories = useSelector(selectExpenseCategories);
  const [newCategory, setNewCategory] = useState(null);

  const addCategory = () => {
    const name = newCategory.trim();
    if (!name) return;
    dispatch(categoryAdded(name));
    onChange(name);
    setNewCategory(null);
  };

  return (
    <div>
      <Label>Category</Label>
      {newCategory === null ? (
        <div className="flex gap-2">
          <Select
            options={categories}
            placeholder="Select Category"
            className="mt-1 flex-1"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            required
          />
          <Button variant="secondary" className="mt-1" onClick={() => setNewCategory("")}>
            New
          </Button>
        </div>
      ) : (
        <div className="flex gap-2 mt-1">
          <Input
            className="flex-1"
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
            placeholder="Enter new category"
          />
          <Button onClick={addCategory}>Add</Button>
          <Button variant="secondary" onClick={() => setNewCategory(null)}>
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
