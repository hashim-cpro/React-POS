import Spinner from "../../components/Spinner";

export default function PillButton({ loading, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-[103px] h-10 bg-accent-primary rounded-[30px] text-on-accent font-semibold flex items-center justify-center"
    >
      {loading ? <Spinner /> : children}
    </button>
  );
}
