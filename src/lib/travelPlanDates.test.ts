import { describe, expect, it } from 'vitest';
import {
  moveTravelPlanDay,
  nextTravelPlanDayDate,
  removeTravelPlanDay,
  syncTravelPlanDates,
} from './travelPlanDates';

const day = (date: string, day_number = 1) => ({ day_number, date });

describe('Travel Planner date reconciliation', () => {
  it('does not change YT5574 gaps on open or save, with or without an anchor', () => {
    const days = ['04 Sep 2027', '06 Sep 2027', '13 Sep 2027', '14 Sep 2027', '16 Sep 2027', '17 Sep 2027'].map(day);
    expect(syncTravelPlanDates(days, '2027-09-02', null)).toBe(days);
    expect(syncTravelPlanDates(days, '2027-09-02', '2027-09-02')).toBe(days);
  });

  it('shifts every day by +3 days while preserving gaps', () => {
    const days = ['04 Sep 2027', '06 Sep 2027', '13 Sep 2027', '14 Sep 2027', '16 Sep 2027', '17 Sep 2027'].map(day);
    expect(syncTravelPlanDates(days, '2027-09-05', '2027-09-02').map(d => d.date)).toEqual([
      '07 Sep 2027', '09 Sep 2027', '16 Sep 2027', '17 Sep 2027', '19 Sep 2027', '20 Sep 2027',
    ]);
  });

  it('keeps legacy consecutive plans aligned with the trip start', () => {
    const days = ['01 Sep 2027', '02 Sep 2027', '03 Sep 2027'].map(day);
    expect(syncTravelPlanDates(days, '2027-09-02', null).map(d => d.date)).toEqual([
      '02 Sep 2027', '03 Sep 2027', '04 Sep 2027',
    ]);
  });

  it('fills a day without a date and accepts ISO dates', () => {
    const days = [day('2027-09-02'), day(''), day('2027-09-04')];
    expect(syncTravelPlanDates(days, '2027-09-02', '2027-09-02').map(d => d.date)).toEqual([
      '2027-09-02', '03 Sep 2027', '2027-09-04',
    ]);
    expect(syncTravelPlanDates(days, '2027-09-05', '2027-09-02').map(d => d.date)).toEqual([
      '2027-09-05', '06 Sep 2027', '2027-09-07',
    ]);
  });

  it('does not renumber dates after removing a day', () => {
    const days = [day('04 Sep 2027', 1), day('06 Sep 2027', 2), day('13 Sep 2027', 3)];
    expect(removeTravelPlanDay(days, 1)).toEqual([
      { day_number: 1, date: '04 Sep 2027' }, { day_number: 2, date: '13 Sep 2027' },
    ]);
  });

  it('uses the previous day + 1 for a new day and keeps dates by position on move', () => {
    const days = [day('04 Sep 2027', 1), day('06 Sep 2027', 2)];
    expect(nextTravelPlanDayDate(days, '2027-09-02')).toBe('07 Sep 2027');
    const moved = moveTravelPlanDay(days, 0, 1);
    expect(moved.map(d => d.date)).toEqual(['04 Sep 2027', '06 Sep 2027']);
    expect(moved[0].day_number).toBe(2);
  });
});
