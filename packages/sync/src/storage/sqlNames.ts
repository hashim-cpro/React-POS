export const quote = (name: string): string => `"${name.replace(/"/g, '""')}"`;

export const placeholders = (count: number): string => Array.from({ length: count }, () => "?").join(", ");
