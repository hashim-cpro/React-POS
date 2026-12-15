import { DOCUMENT_PREFIXES, DOCUMENT_TYPES, formatDocumentNumber, type DocumentType } from "@orderup/domain";
import type { Engine } from "@orderup/sync";
import { amount, text } from "./rows.ts";

const LOCAL_PREFIX_LENGTH = 4;

export const seriesId = (deviceId: string, type: DocumentType): string => `${deviceId}_n${DOCUMENT_TYPES.indexOf(type)}`;

export const devicePrefixOf = async (engine: Engine, deviceId: string): Promise<string> => {
  const device = await engine.get("devices", deviceId);
  const registered = text(device?.numberPrefix);
  return registered || `L${deviceId.replace(/[^A-Za-z0-9]/g, "").slice(-LOCAL_PREFIX_LENGTH)}`;
};

export const claimDocumentNumber = async (engine: Engine, deviceId: string, type: DocumentType, sequence: number): Promise<void> => {
  const id = seriesId(deviceId, type);
  const series = await engine.get("number_series", id);
  if (!series) await engine.insert("number_series", { id, seriesDeviceId: deviceId, documentType: type, prefix: DOCUMENT_PREFIXES[type], nextNumber: sequence + 1 });
  else if (amount(series.nextNumber) <= sequence) await engine.update("number_series", id, { nextNumber: sequence + 1 });
};

export const peekDocumentNumber = async (engine: Engine, deviceId: string, type: DocumentType): Promise<{ devicePrefix: string; next: number }> => {
  const series = await engine.get("number_series", seriesId(deviceId, type));
  return { devicePrefix: await devicePrefixOf(engine, deviceId), next: series ? Math.max(1, amount(series.nextNumber)) : 1 };
};

export const nextDocumentNumber = async (engine: Engine, deviceId: string, type: DocumentType): Promise<string> => {
  const id = seriesId(deviceId, type);
  const series = await engine.get("number_series", id);
  const next = series ? Math.max(1, amount(series.nextNumber)) : 1;
  if (series) await engine.update("number_series", id, { nextNumber: next + 1 });
  else await engine.insert("number_series", { id, seriesDeviceId: deviceId, documentType: type, prefix: DOCUMENT_PREFIXES[type], nextNumber: next + 1 });
  return formatDocumentNumber(DOCUMENT_PREFIXES[type], await devicePrefixOf(engine, deviceId), next);
};
