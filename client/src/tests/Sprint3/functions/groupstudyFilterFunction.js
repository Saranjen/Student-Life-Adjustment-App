export function filterStudyGroups(
  groups,
  {filter, typeFilter, onlyAvailable, selectedDate},
) {
  return groups.filter(group => {
    const searchTerm = filter?.toLowerCase() || '';

    const matchesText =
      group.subject.toLowerCase().startsWith(searchTerm) ||
      group.buildingCode.toLowerCase().startsWith(searchTerm) ||
      group.title.toLowerCase().startsWith(searchTerm);

    const matchesType = typeFilter ? group.type === typeFilter : true;

    const hasSpots = group.joinedMembers < group.members;

    const matchesDate = selectedDate
      ? new Date(group.date).toDateString() ===
        new Date(selectedDate).toDateString()
      : true;

    return (
      matchesText &&
      matchesType &&
      (onlyAvailable ? hasSpots : true) &&
      matchesDate
    );
  });
}
