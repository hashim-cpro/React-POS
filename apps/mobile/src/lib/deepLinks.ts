const PAKISTAN_CODE = "92";
const LOCAL_NUMBER_LENGTH = 10;

export const internationalNumber = (raw: string, countryCode = PAKISTAN_CODE): string => {
  const digits = raw.replace(/\D/g, "");
  if (!digits || raw.trim().startsWith("+")) return digits;
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0")) return countryCode + digits.slice(1);
  return digits.length <= LOCAL_NUMBER_LENGTH ? countryCode + digits : digits;
};

export const callLink = (raw: string): string | null => {
  const number = internationalNumber(raw);
  return number ? `tel:+${number}` : null;
};

export const whatsappLink = (raw: string, message: string): string | null => {
  const number = internationalNumber(raw);
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
};
