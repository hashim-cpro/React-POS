import { useRef, useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import Popup from "../../components/Popup";
import TextButton from "../../components/TextButton";
import usePointerDrag from "../../hooks/usePointerDrag";
import AddViewMenu from "./AddViewMenu";
import ViewTab from "./ViewTab";
import ViewTabMenu from "./ViewTabMenu";

const pointAnchor = (event) => ({ left: event.clientX, right: event.clientX, top: event.clientY, bottom: event.clientY });

export default function ViewTabs({ listView, optionsRef, optionsOpen, onOptions, children }) {
  const { views, view, counts, isDraft, actions } = listView;
  const listRef = useRef(null);
  const addRef = useRef(null);
  const [menu, setMenu] = useState(null);
  const [dropIndex, setDropIndex] = useState(null);
  const close = () => setMenu(null);

  const drag = usePointerDrag({
    onMove: (dragged, event) => {
      const tabs = [...listRef.current.querySelectorAll("[data-view]")].filter((tab) => tab.dataset.view !== dragged.id);
      const before = tabs.findIndex((tab) => {
        const rect = tab.getBoundingClientRect();
        return event.clientX < rect.left + rect.width / 2;
      });
      setDropIndex(before === -1 ? tabs.length : before);
    },
    onEnd: (dragged) => {
      const rest = views.filter((candidate) => candidate.id !== dragged.id).map((candidate) => candidate.id);
      if (dropIndex !== null) actions.reorderViews([...rest.slice(0, dropIndex), dragged.id, ...rest.slice(dropIndex)]);
      setDropIndex(null);
    },
  });

  const others = views.filter((candidate) => candidate.id !== drag.dragging?.id);

  return (
    <div className="flex min-w-0 items-center gap-0.5 max-md:gap-2 md:flex-wrap">
      <div ref={listRef} role="tablist" aria-label="Views" className="flex min-w-0 items-center gap-0.5 max-md:flex-1 max-md:overflow-x-auto max-md:[scrollbar-width:none] md:flex-wrap">
        {views.map((candidate) => (
          <ViewTab
            key={candidate.id}
            ref={candidate.id === view.id ? optionsRef : undefined}
            view={candidate}
            active={candidate.id === view.id}
            count={candidate.showCount === false ? undefined : counts[candidate.id]}
            draft={candidate.id === view.id && isDraft}
            dragging={drag.dragging?.id === candidate.id}
            dropBefore={dropIndex !== null && others[dropIndex]?.id === candidate.id}
            optionsOpen={optionsOpen}
            onSelect={() => !drag.consumeClick() && candidate.id !== view.id && actions.selectView(candidate.id)}
            onOptions={(event) => onOptions(event.currentTarget)}
            onContextMenu={(event) => {
              event.preventDefault();
              setMenu({ kind: "tab", view: candidate, anchor: pointAnchor(event) });
            }}
            onPointerDown={(event) => drag.onPointerDown(event, candidate)}
          />
        ))}
      </div>
      <button
        ref={addRef}
        type="button"
        aria-label="Add view"
        aria-expanded={menu?.kind === "add"}
        onClick={() => setMenu({ kind: "add", anchor: addRef.current })}
        className="inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-md border border-transparent px-2.5 font-sans text-label-sm text-text-muted hover:bg-accent-ghost hover:text-text max-md:hidden"
      >
        <PlusIcon className="h-4 w-4" aria-hidden="true" />
        View
      </button>
      {isDraft && (
        <span className="ml-1 inline-flex items-center gap-0.5 font-sans text-caption text-text-muted">
          Unsaved changes
          {!view.locked && (
            <TextButton className="h-7" onClick={actions.commitDraft}>
              Save
            </TextButton>
          )}
          <TextButton className="h-7" onClick={() => actions.saveDraftAsNew(`${view.name} copy`)}>
            Save as new view
          </TextButton>
          <TextButton className="h-7" onClick={actions.discardDraft}>
            Reset
          </TextButton>
        </span>
      )}
      <span className="flex-1 max-md:hidden" />
      {children}
      {menu?.kind === "tab" && (
        <Popup anchor={menu.anchor} onClose={close}>
          <ViewTabMenu view={menu.view} actions={actions} onClose={close} />
        </Popup>
      )}
      {menu?.kind === "add" && (
        <Popup anchor={menu.anchor} onClose={close}>
          <AddViewMenu
            openView={view}
            onCreate={(options) => {
              actions.createView(options);
              close();
            }}
          />
        </Popup>
      )}
    </div>
  );
}
