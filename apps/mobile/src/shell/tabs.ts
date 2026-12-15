export const TABS = [
  { value: "khata", label: "Khata" },
  { value: "recovery", label: "Recovery" },
  { value: "sync", label: "Sync" },
] as const;

export type TabId = (typeof TABS)[number]["value"];

export interface TabScreenProps {
  onOpenParty: (partyId: string) => void;
}
