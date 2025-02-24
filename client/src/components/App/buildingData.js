const buildingData = {
  PAC: {
    acronym: 'PAC',
    name: 'Physical Activities Complex',
    faculty: 'General UWaterloo',
    pictureLink:
      'https://athletics.uwaterloo.ca/images/2022/3/22/Photo_2021_08_16_1_10_47_PM.jpg?width=1600&height=900&mode=max',
    features: [
      'Fitness centre',
      'Sports facilities',
      'Washrooms',
      'Food',
      'Microwave',
    ],
  },
    PAC: {
        acronym: "PAC",
        name: "Physical Activities Complex",
        faculty: "General UWaterloo",
        pictureLink: "https://athletics.uwaterloo.ca/images/2022/3/22/Photo_2021_08_16_1_10_47_PM.jpg?width=1600&height=900&mode=max",
        features: ["Fitness centre", "Sports facilities", "Washrooms", "Food", "Microwave",],
        floors: [
            {id: 0, name: "Basement", path:"/PAC/Basement"},
            {id: 1, name: "Floor 1", path:"/PAC/Floor1"},
            {id: 2, name: "Floor 2", path:"/PAC/Floor2"},
            {id: 3, name: "Floor 3", path:"/PAC/Floor3"}] 
    },

  MC: {
    acronym: 'MC',
    name: 'Mathematics and Computer',
  },
    MC: {
        acronym: "MC",
        name: "Mathematics and Computer",
        faculty: "Math",
        pictureLink: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/WaterlooMathBuilding.jpg/1200px-WaterlooMathBuilding.jpg",
        features: ["Computer Labs", "Lecture Halls","W Store", "Washrooms", "Food", "Microwaves",],
        floors: [
            {id: 0, name: "Floor 0", path:"/MC/Basement"},
            {id: 1, name: "Floor 1", path:"/MC/Floor1"},
            {id: 2, name: "Floor 2", path:"/MC/Floor2"},
            {id: 3, name: "Floor 3", path:"/MC/Floor3"},
            {id: 4, name: "Floor 4", path:"/MC/Floor4"},
            {id: 5, name: "Floor 5", path:"/MC/Floor5"},
            {id: 6, name: "Floor 6", path:"/MC/Floor6"},
            {id: 7, name: "Penthouse", path:"/MC/Penthouse"}] 
    },

  SCH: {
    acronym: 'SCH',
    name: 'South Campus Hall',
  },
    SCH: {
        acronym: "SCH",
        name: "South Campus Hall",
        faculty: "General UWaterloo",
        pictureLink: "https://theroadtoengineering.com/wp-content/uploads/2022/02/img_7626.jpg?w=739",
        features: ["W Store", "Washrooms", "Food",],
        floors: [
            {id: 0, name: "Basement", path:"/SCH/Basement"},
            {id: 1, name: "Floor 1", path:"/SCH/Floor1"},
            {id: 2, name: "Floor 2", path:"/SCH/Floor2"},
            {id: 3, name: "Penthouse", path:"/SCH/Penthouse"}] 
    },

  HH: {
    acronym: 'HH',
    name: 'Hagey Hall',
  },
    HH: {
        acronym: "HH",
        name: "Hagey Hall",
        faculty: "Arts",
        pictureLink: "https://uwaterloo.ca/innovation60/sites/default/files/uploads/images/hageyhub_exterior-oct2016.jpeg",
        features: ["Lecture Halls", "Washrooms", "Food",],
        floors: [
            {id: 0, name: "Basement", path:"/HH/Basement"},
            {id: 1, name: "Floor 1", path:"/HH/Floor1"},
            {id: 2, name: "Floor 2", path:"/HH/Floor2"},
            {id: 3, name: "Floor 3", path:"/HH/Floor3"},
            {id: 4, name: "Floor 4", path:"/HH/Floor4"}] 
    },
};

export default buildingData;
