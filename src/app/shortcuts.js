import { navigation } from "./navigation";

export const shortcuts = {
  commandPalette: "Mod K",
  focusSearch: "/",
  newSale: "F2",
  newItem: "Alt N",
  undo: "Mod Z",
  primaryAction: "Mod Enter",
  submit: "Enter",
  close: "Escape",
  toggleWholesale: "Alt W",
  previousLine: "Mod ArrowUp",
  nextLine: "Mod ArrowDown",
  removeLine: "Delete",
  increaseQuantity: "+",
  decreaseQuantity: "-",
  printReceipt: "Mod P",
};

export const shortcutGroups = [
  {
    title: "Everywhere",
    items: [
      { combo: shortcuts.commandPalette, label: "Open the command palette" },
      { combo: shortcuts.focusSearch, label: "Focus the page search (or just start typing)" },
      { combo: shortcuts.newSale, label: "Start a new sale" },
      { combo: shortcuts.newItem, label: "Add a new item on this page" },
      { combo: shortcuts.undo, label: "Undo the last action while its toast is showing" },
      { combo: shortcuts.close, label: "Close the open dialog or step back" },
      { combo: "Alt", label: "Hold to show page keys on the rail" },
    ],
  },
  {
    title: "Pages",
    items: navigation.map((item) => ({ combo: item.shortcut, label: `Go to ${item.label}` })),
  },
  {
    title: "Sales",
    items: [
      { combo: shortcuts.submit, label: "Add the highlighted product, or complete the payment" },
      { combo: "3*", label: "Type a quantity and * before scanning to add several" },
      { combo: "10%", label: "Type a percentage and Enter to discount the selected line" },
      { combo: shortcuts.primaryAction, label: "Charge the sale" },
      { combo: shortcuts.toggleWholesale, label: "Switch between retail and wholesale" },
      { combo: shortcuts.previousLine, label: "Select the previous cart line" },
      { combo: shortcuts.nextLine, label: "Select the next cart line" },
      { combo: shortcuts.increaseQuantity, label: "One more of the selected line (search empty)" },
      { combo: shortcuts.decreaseQuantity, label: "One less of the selected line (search empty)" },
      { combo: shortcuts.removeLine, label: "Remove the selected line" },
      { combo: "1", label: "Pick the payment method while paying (1 to 4)" },
      { combo: shortcuts.printReceipt, label: "Print the last receipt" },
    ],
  },
  {
    title: "Purchases and expenses",
    items: [
      { combo: shortcuts.submit, label: "Add the line or expense and start the next one" },
      { combo: shortcuts.primaryAction, label: "Save the purchase bill" },
    ],
  },
];
