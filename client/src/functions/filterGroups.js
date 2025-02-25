const filterStudyGroups = (studyGroups, filter) => {
  return filter
    ? studyGroups.filter(group =>
        group.subject.toLowerCase().includes(filter.toLowerCase()),
      )
    : studyGroups;
};

module.exports = filterStudyGroups;
