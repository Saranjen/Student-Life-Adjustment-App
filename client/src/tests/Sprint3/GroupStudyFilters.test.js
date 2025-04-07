import {filterStudyGroups} from '../Sprint3/functions/groupstudyFilterFunction';

const mockGroups = [
  {
    groupId: 1,
    title: 'Math 101 Review',
    subject: 'Math',
    buildingCode: 'MC',
    type: 'Quiet',
    members: 5,
    joinedMembers: 2,
    date: '2025-04-05',
  },
  {
    groupId: 2,
    title: 'Chemistry Chill',
    subject: 'Chemistry',
    buildingCode: 'ESC',
    type: 'Discussion-Based',
    members: 3,
    joinedMembers: 3,
    date: '2025-04-05',
  },
  {
    groupId: 3,
    title: 'Physics Planning',
    subject: 'Physics',
    buildingCode: 'PHY',
    type: 'Quiet',
    members: 4,
    joinedMembers: 1,
    date: '2025-04-06',
  },
];

describe('filterStudyGroups', () => {
  it('filters by text input (subject/title/building)', () => {
    const filtered = filterStudyGroups(mockGroups, {filter: 'math'});
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Math 101 Review');
  });

  it('filters by group type', () => {
    const filtered = filterStudyGroups(mockGroups, {typeFilter: 'Quiet'});
    expect(filtered).toHaveLength(2);
  });

  it('filters by availability only', () => {
    const filtered = filterStudyGroups(mockGroups, {onlyAvailable: true});
    expect(filtered).toHaveLength(2); // excludes Chemistry Chill (full)
  });

  it('filters by exact date match', () => {
    const filtered = filterStudyGroups(mockGroups, {
      selectedDate: '2025-04-06',
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Physics Planning');
  });

  it('returns all when no filters applied', () => {
    const filtered = filterStudyGroups(mockGroups, {});
    expect(filtered).toHaveLength(3);
  });

  it('combines filters', () => {
    const filtered = filterStudyGroups(mockGroups, {
      filter: 'physics',
      typeFilter: 'Quiet',
      onlyAvailable: true,
      selectedDate: '2025-04-06',
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Physics Planning');
  });
});
