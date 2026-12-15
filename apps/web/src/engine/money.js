export const toPaisa = (rupees) => Math.round((Number(rupees) || 0) * 100);

export const toRupees = (paisa) => (Number(paisa) || 0) / 100;

export const today = () => new Date().toISOString().slice(0, 10);
