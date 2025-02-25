const filterStudyGroups = require('../../functions/filterGroups');

describe('filterStudyGroups function', () => {
  const studyGroups = [
    {id: 1, title: 'Math Group', subject: 'Mathematics', members: 5},
    {id: 2, title: 'Physics Group', subject: 'Physics', members: 4},
    {id: 3, title: 'Biology Group', subject: 'Biology', members: 6},
  ];

  test('returns all study groups when filter is empty', () => {
    const filtered = filterStudyGroups(studyGroups, '');
    expect(filtered).toEqual(studyGroups);
  });

  test('filters study groups correctly when a valid filter is applied', () => {
    const filtered = filterStudyGroups(studyGroups, 'Physics');
    expect(filtered).toEqual([
      {id: 2, title: 'Physics Group', subject: 'Physics', members: 4},
    ]);
  });

  test('is case insensitive when filtering', () => {
    const filtered = filterStudyGroups(studyGroups, 'biology');
    expect(filtered).toEqual([
      {id: 3, title: 'Biology Group', subject: 'Biology', members: 6},
    ]);
  });

  test('returns an empty array when no match is found', () => {
    const filtered = filterStudyGroups(studyGroups, 'History');
    expect(filtered).toEqual([]);
  });

  test('filters correctly with partial subject names', () => {
    const filtered = filterStudyGroups(studyGroups, 'bio');
    expect(filtered).toEqual([
      {id: 3, title: 'Biology Group', subject: 'Biology', members: 6},
    ]);
  });

  test('does not modify the original array', () => {
    const originalGroups = [...studyGroups];
    filterStudyGroups(studyGroups, 'Physics');
    expect(studyGroups).toEqual(originalGroups);
  });
});
