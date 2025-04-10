import {handleJoinGroup} from '../Sprint3/functions/groupStudyHandleJoinFunction';

global.fetch = jest.fn();
global.alert = jest.fn();

describe('handleJoinGroup', () => {
  const mockGroups = [
    {
      groupId: 1,
      title: 'Group 1',
      joinedMembers: 2,
      members: 5,
      alreadyJoined: 0,
    },
    {
      groupId: 2,
      title: 'Group 2',
      joinedMembers: 3,
      members: 5,
      alreadyJoined: 0,
    },
  ];

  let setStudyGroups;

  beforeEach(() => {
    fetch.mockReset();
    alert.mockReset();
    setStudyGroups = jest.fn();
  });

  it('should update the correct group if join is successful', async () => {
    fetch.mockResolvedValueOnce({ok: true});

    await handleJoinGroup({
      groupId: 1,
      username: 'testuser',
      studyGroups: mockGroups,
      setStudyGroups,
    });

    expect(fetch).toHaveBeenCalledWith(
      '/api/addGroupMember',
      expect.any(Object),
    );
    expect(setStudyGroups).toHaveBeenCalledWith(expect.any(Function));

    const updated = setStudyGroups.mock.calls[0][0](mockGroups);
    expect(updated[0].joinedMembers).toBe(3);
    expect(updated[0].alreadyJoined).toBe(1);
  });

  it('should alert on failure if fetch is not ok', async () => {
    fetch.mockResolvedValueOnce({ok: false});

    await handleJoinGroup({
      groupId: 1,
      username: 'testuser',
      studyGroups: mockGroups,
      setStudyGroups,
    });

    expect(alert).toHaveBeenCalledWith('Failed to join the study group');
  });

  it('should alert if fetch throws an error', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'));

    await handleJoinGroup({
      groupId: 1,
      username: 'testuser',
      studyGroups: mockGroups,
      setStudyGroups,
    });

    expect(alert).toHaveBeenCalledWith('Failed to join the study group');
  });

  it('should not update any group if groupId does not exist', async () => {
    fetch.mockResolvedValueOnce({ok: true});

    await handleJoinGroup({
      groupId: 999, // Non-existent group
      username: 'testuser',
      studyGroups: mockGroups,
      setStudyGroups,
    });

    const updated = setStudyGroups.mock.calls[0][0](mockGroups);
    expect(updated).toEqual(mockGroups); // no change
  });

  it('should still increment if alreadyJoined was already 1', async () => {
    const modifiedGroups = [
      {...mockGroups[0], alreadyJoined: 1},
      mockGroups[1],
    ];
    fetch.mockResolvedValueOnce({ok: true});

    await handleJoinGroup({
      groupId: 1,
      username: 'testuser',
      studyGroups: modifiedGroups,
      setStudyGroups,
    });

    const updated = setStudyGroups.mock.calls[0][0](modifiedGroups);
    expect(updated[0].joinedMembers).toBe(3); // still increases
    expect(updated[0].alreadyJoined).toBe(1); // remains the same
  });

  it('should call fetch with correct request payload', async () => {
    fetch.mockResolvedValueOnce({ok: true});

    const groupId = 2;
    const username = 'anotherUser';

    await handleJoinGroup({
      groupId,
      username,
      studyGroups: mockGroups,
      setStudyGroups,
    });

    expect(fetch).toHaveBeenCalledWith('/api/addGroupMember', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({groupId, username}),
    });
  });
});
