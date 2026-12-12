import Label from "../../components/Label";

export default function ProfileField({ label, value }) {
  return (
    <div>
      <Label>{label}</Label>
      <p className="mt-1 text-text-primary">{value}</p>
    </div>
  );
}
