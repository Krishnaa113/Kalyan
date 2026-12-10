const DAY_MS = 24 * 60 * 60 * 1000;

const toUtcMs = (date) => Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10));

const formatDayMonth = (ms) => {
    const d = new Date(ms);
    return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

const panna = (value) => (/^\d{3}$/.test(String(value ?? '')) ? String(value) : null);
const jodi = (value) => (/^\d{2}$/.test(String(value ?? '')) ? String(value) : null);

/**
 * Group results ("YYYY-MM-DD" dates) into Monday–Sunday weeks, newest week first.
 * Each day is { open, jodi, close } or null when no result was declared.
 */
export const buildChartWeeks = (results = []) => {
    const weeks = new Map();
    for (const r of results) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(r?.date || '')) continue;
        const day = toUtcMs(r.date);
        const weekStart = day - ((new Date(day).getUTCDay() + 6) % 7) * DAY_MS;
        if (!weeks.has(weekStart)) weeks.set(weekStart, Array(7).fill(null));
        weeks.get(weekStart)[(day - weekStart) / DAY_MS] = {
            open: panna(r.openResult?.single),
            jodi: jodi(r.jodiDigit),
            close: panna(r.closeResult?.single),
        };
    }
    return [...weeks.entries()]
        .sort((a, b) => b[0] - a[0])
        .map(([start, days]) => ({
            key: String(start),
            label: `${formatDayMonth(start)}\n${formatDayMonth(start + 6 * DAY_MS)}`,
            days,
        }));
};
