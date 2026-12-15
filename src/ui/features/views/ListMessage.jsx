import Button from "../../components/Button";
import StateMessage from "../../components/StateMessage";
import { isFilterSet } from "../../../lib/rowFilters";
import { describeFilters } from "./viewModel";

const plural = (count, noun) => (count === 1 ? noun.one : noun.many);

export default function ListMessage({ listView, status, onRetry, emptyState }) {
  const { list, view, query, searched, totalRows, fieldsById, actions, views } = listView;
  const { noun } = list;

  if (status === "error") {
    return (
      <StateMessage title={`Couldn't load ${noun.many}`} meta="Check the connection, then try again.">
        {onRetry && (
          <Button size="sm" onClick={onRetry}>
            Retry
          </Button>
        )}
      </StateMessage>
    );
  }

  if (!totalRows) {
    return (
      <StateMessage title={emptyState?.title ?? `No ${noun.many} yet`} meta={emptyState?.meta}>
        {emptyState?.action}
      </StateMessage>
    );
  }

  const filters = (view.filters ?? []).filter(isFilterSet);
  const where = describeFilters(filters, fieldsById);
  const hidden = filters.length ? searched.length : 0;
  const filterNames = [...new Set(filters.map((filter) => fieldsById[filter.field]?.name).filter(Boolean))].join(" and ");
  const title = query ? `No ${noun.many} match “${query}”${where ? ` in ${where}` : ""}` : `No ${noun.many} match ${where}`;

  return (
    <StateMessage title={title} meta={hidden > 0 ? `${hidden} ${hidden === 1 ? "match is" : "matches are"} hidden by the ${filterNames} ${filters.length === 1 ? "filter" : "filters"}.` : undefined}>
      {filters.length > 0 && (
        <Button size="sm" onClick={actions.clearFilters}>
          Clear filters
        </Button>
      )}
      {query && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (views[0].id !== view.id) actions.selectView(views[0].id);
            else actions.setQuery("");
          }}
        >
          {views[0].id !== view.id ? `Search all ${plural(2, noun)}` : "Clear search"}
        </Button>
      )}
    </StateMessage>
  );
}
