const PRESERVED_TERMS = {
  thptqg: "THPTQG",
  oxyz: "Oxyz",
  pdf: "PDF",
  btvn: "BTVN",
  bayes: "Bayes",
};

export function toSentenceCase(value) {
  const text = String(value ?? "").trim();
  if (!text) return "";
  const sentence = text.toLocaleLowerCase("vi-VN").replace(/^\p{L}/u, (letter) => letter.toLocaleUpperCase("vi-VN"));
  return sentence.replace(/\b(thptqg|oxyz|pdf|btvn|bayes)\b/giu, (term) => PRESERVED_TERMS[term.toLocaleLowerCase("vi-VN")]);
}
