const format = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
/** Sana va vaqt, Toshkent vaqti bilan */
export const When = ({ at }) => <time dateTime={at} className="whitespace-nowrap tabular-nums">{format.format(new Date(at)).replace(',', '')}</time>;
