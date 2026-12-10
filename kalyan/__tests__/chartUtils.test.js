import { buildChartWeeks } from '../src/modules/chart/utils/chartUtils';

test('groups results into Monday–Sunday weeks, newest first', () => {
    const weeks = buildChartWeeks([
        { date: '2026-12-07', openResult: { single: '128' }, jodiDigit: '15', closeResult: { single: '357' } }, // Monday
        { date: '2026-12-13', openResult: { single: '***' }, jodiDigit: '4*', closeResult: {} }, // Sunday, not declared
        { date: '2026-12-14', openResult: { single: '550' }, jodiDigit: '00', closeResult: { single: '000' } }, // next Monday
        { date: 'bad' },
    ]);

    expect(weeks).toHaveLength(2);
    expect(weeks[0].label).toBe('14/12\n20/12');
    expect(weeks[0].days[0]).toEqual({ open: '550', jodi: '00', close: '000' });
    expect(weeks[1].label).toBe('07/12\n13/12');
    expect(weeks[1].days[0]).toEqual({ open: '128', jodi: '15', close: '357' });
    expect(weeks[1].days[6]).toEqual({ open: null, jodi: null, close: null });
    expect(weeks[1].days[1]).toBeNull();
});
