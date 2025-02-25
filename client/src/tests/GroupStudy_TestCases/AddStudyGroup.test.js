const addStudyGroup = require('../../functions/addStudyGroup');

describe('addStudyGroup function', () => {
  test('adds a new study group correctly', () => {
    const prevGroups = [
      {id: 1, title: 'Math Group', subject: 'Mathematics', members: 5},
      {id: 2, title: 'Physics Group', subject: 'Physics', members: 4},
    ];

    const newGroup = {
      title: 'Biology Study Group',
      subject: 'Biology',
      members: 6,
      type: 'Discussion-Based',
      recurring: false,
      ratings: [5, 4],
    };

    const updatedGroups = addStudyGroup(newGroup, prevGroups);

    expect(updatedGroups).toEqual([
      {id: 1, title: 'Math Group', subject: 'Mathematics', members: 5},
      {id: 2, title: 'Physics Group', subject: 'Physics', members: 4},
      {id: 3, ...newGroup},
    ]);
  });

  test('increments ID correctly when list is empty', () => {
    const prevGroups = [];

    const newGroup = {
      title: 'Chemistry Study Group',
      subject: 'Chemistry',
      members: 3,
      type: 'Quiet',
      recurring: true,
      ratings: [3, 4],
    };

    const updatedGroups = addStudyGroup(newGroup, prevGroups);

    expect(updatedGroups).toEqual([{id: 1, ...newGroup}]);
  });

  test('does not modify original study groups array', () => {
    const prevGroups = [
      {id: 1, title: 'Math Group', subject: 'Mathematics', members: 5},
    ];

    const newGroup = {
      title: 'History Study Group',
      subject: 'History',
      members: 7,
    };

    const prevGroupsCopy = [...prevGroups];
    addStudyGroup(newGroup, prevGroups);

    expect(prevGroups).toEqual(prevGroupsCopy);
  });

  test('handles adding multiple study groups correctly', () => {
    let prevGroups = [
      {id: 1, title: 'Math Group', subject: 'Mathematics', members: 5},
    ];

    const newGroup1 = {title: 'History Group', subject: 'History', members: 7};
    const newGroup2 = {title: 'Science Group', subject: 'Science', members: 4};

    prevGroups = addStudyGroup(newGroup1, prevGroups);
    prevGroups = addStudyGroup(newGroup2, prevGroups);

    expect(prevGroups).toEqual([
      {id: 1, title: 'Math Group', subject: 'Mathematics', members: 5},
      {id: 2, ...newGroup1},
      {id: 3, ...newGroup2},
    ]);
  });
});
