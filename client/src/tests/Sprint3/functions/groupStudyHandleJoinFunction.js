export const handleJoinGroup = async ({
  groupId,
  username,
  studyGroups,
  setStudyGroups,
}) => {
  try {
    const res = await fetch('/api/addGroupMember', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({groupId, username}),
    });

    if (!res.ok) throw new Error('Failed to join the group');

    setStudyGroups(prevGroups =>
      prevGroups.map(group =>
        group.groupId === groupId
          ? {
              ...group,
              joinedMembers: group.joinedMembers + 1,
              alreadyJoined: 1,
            }
          : group,
      ),
    );
  } catch (err) {
    console.error('Join Error:', err);
    alert('Failed to join the study group');
  }
};
