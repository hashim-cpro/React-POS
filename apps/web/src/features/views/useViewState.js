import { useCallback, useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { changeViews } from "../../data/workspace/viewCommands";
import { draftChanged, draftCleared, selectActiveViews, selectViewDrafts, selectViews, viewActivated, viewSaved } from "./viewsSlice";
import { decodeFilters, decodeSort, encodeSort, queryEquals, stripMeta } from "./viewModel";

const URL_KEYS = { view: "view", sort: "sort", filters: "filters", query: "q" };

const readUrlQuery = (params) => ({
  sort: params.has(URL_KEYS.sort) ? decodeSort(params.get(URL_KEYS.sort)) : null,
  filters: params.has(URL_KEYS.filters) ? decodeFilters(params.get(URL_KEYS.filters)) : null,
});

export default function useViewState(list) {
  const dispatch = useDispatch();
  const allViews = useSelector(selectViews);
  const drafts = useSelector(selectViewDrafts);
  const active = useSelector(selectActiveViews);
  const [params, setParams] = useSearchParams();
  const views = useMemo(() => allViews.filter((view) => view.page === list.page), [allViews, list.page]);

  const requestedId = params.get(URL_KEYS.view) ?? active[list.page];
  const savedView = views.find((view) => view.id === requestedId) ?? views[0];
  const draft = drafts[savedView.id];
  const view = useMemo(() => (draft ? { ...savedView, ...draft } : savedView), [savedView, draft]);
  const query = params.get(URL_KEYS.query) ?? "";

  const adoptedUrl = useRef(null);
  useEffect(() => {
    if (adoptedUrl.current === savedView.id) return;
    adoptedUrl.current = savedView.id;
    const fromUrl = readUrlQuery(params);
    const patch = {};
    if (fromUrl.sort && !queryEquals(fromUrl.sort, view.sort)) patch.sort = fromUrl.sort;
    if (fromUrl.filters && !queryEquals(fromUrl.filters, view.filters)) patch.filters = fromUrl.filters;
    if (Object.keys(patch).length) dispatch(draftChanged({ id: savedView.id, patch }));
  }, [savedView.id, params, view, dispatch]);

  useEffect(() => {
    if (adoptedUrl.current !== savedView.id) return;
    const next = new URLSearchParams(params);
    next.set(URL_KEYS.view, view.id);
    const sort = encodeSort(view.sort);
    if (sort) next.set(URL_KEYS.sort, sort);
    else next.delete(URL_KEYS.sort);
    if (view.filters?.length) next.set(URL_KEYS.filters, JSON.stringify(view.filters));
    else next.delete(URL_KEYS.filters);
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
  }, [view, savedView.id, params, setParams]);

  const setQuery = useCallback(
    (text) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (text) next.set(URL_KEYS.query, text);
          else next.delete(URL_KEYS.query);
          return next;
        },
        { replace: true }
      ),
    [setParams]
  );

  const selectView = useCallback(
    (id) => {
      dispatch(viewActivated({ page: list.page, id }));
      setParams(
        (current) => {
          const next = new URLSearchParams();
          next.set(URL_KEYS.view, id);
          if (current.get(URL_KEYS.query)) next.set(URL_KEYS.query, current.get(URL_KEYS.query));
          return next;
        },
        { replace: false }
      );
    },
    [dispatch, list.page, setParams]
  );

  const isDraft = Boolean(draft);
  const writesDraft = isDraft || savedView.locked;

  const update = useCallback(
    (patch) => {
      if (writesDraft) dispatch(draftChanged({ id: savedView.id, patch }));
      else dispatch(changeViews(viewSaved({ ...stripMeta(savedView), ...patch })));
    },
    [dispatch, savedView, writesDraft]
  );

  const saveView = useCallback((target, patch) => dispatch(changeViews(viewSaved({ ...stripMeta(target), ...patch }))), [dispatch]);

  const commitDraft = useCallback(() => {
    dispatch(changeViews(viewSaved({ ...stripMeta(savedView), ...draft })));
    dispatch(draftCleared(savedView.id));
  }, [dispatch, savedView, draft]);

  const discardDraft = useCallback(() => dispatch(draftCleared(savedView.id)), [dispatch, savedView.id]);

  return { views, savedView, view, isDraft, query, setQuery, selectView, update, saveView, commitDraft, discardDraft };
}
