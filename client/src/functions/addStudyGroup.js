const addStudyGroup = (newGroup, prevGroups) => {
  return [...prevGroups, {id: prevGroups.length + 1, ...newGroup}];
};

module.exports = addStudyGroup;
