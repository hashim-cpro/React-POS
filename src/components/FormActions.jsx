import Button from "./Button";

export default function FormActions({ submitLabel, onCancel }) {
  return (
    <div className="flex justify-end space-x-3 mt-6">
      <Button variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit">{submitLabel}</Button>
    </div>
  );
}
