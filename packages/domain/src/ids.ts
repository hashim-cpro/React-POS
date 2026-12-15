export const MAX_DOCUMENT_ID_LENGTH = 26;
export const MAX_ROW_ID_LENGTH = 36;

const ROW_ID = /^[A-Za-z0-9][A-Za-z0-9_]*$/;

export const isValidRowId = (id: string, maxLength = MAX_ROW_ID_LENGTH): boolean => id.length <= maxLength && ROW_ID.test(id);

export const isValidDocumentId = (id: string): boolean => isValidRowId(id, MAX_DOCUMENT_ID_LENGTH);

export const voucherIdFor = (documentId: string): string => `v_${documentId}`;

export const voucherLineIdFor = (voucherId: string, position: number): string => `${voucherId}_${position}`;

export const movementIdFor = (documentId: string, position: number): string => `m_${documentId}_${position}`;

export const instalmentDueIdFor = (planId: string, sequence: number): string => `d_${planId}_${sequence}`;

export const allocationIdFor = (paymentId: string, position: number): string => `a_${paymentId}_${position}`;
