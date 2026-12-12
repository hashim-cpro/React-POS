import { read, utils, writeFile } from "xlsx-js-style";

const HEADER_STYLE = { font: { bold: true }, fill: { fgColor: { rgb: "CCCCCC" } } };

export const downloadSheet = (rows, { sheet, file }) => {
  const worksheet = utils.json_to_sheet(rows);
  const range = utils.decode_range(worksheet["!ref"]);
  for (let column = range.s.c; column <= range.e.c; column += 1) {
    const cell = worksheet[utils.encode_cell({ r: 0, c: column })];
    if (cell) cell.s = HEADER_STYLE;
  }
  const workbook = utils.book_new();
  utils.book_append_sheet(workbook, worksheet, sheet);
  writeFile(workbook, file);
};

export const readSheet = async (file) => {
  const workbook = read(await file.arrayBuffer());
  return utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
};
