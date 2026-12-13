export default function TableMessageRow({ span, children }) {
  return (
    <tr>
      <td colSpan={span} className="h-[168px] border-t bg-surface px-4 text-center align-middle">
        <span className="sticky left-4 inline-block">{children}</span>
      </td>
    </tr>
  );
}
