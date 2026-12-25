/** Faqat shu saytdagi yo'llarga yo'naltiradi (ochiq redirect'dan himoya) */
export const safeNext = (value, fallback = '/host') => (/^\/(?![/\\])[^\\\s]*$/.test(value ?? '') ? value : fallback);
