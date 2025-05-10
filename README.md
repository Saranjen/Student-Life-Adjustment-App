[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/WKF7bdtB)

# MSE 342 - Team Project

### Demo Of App (Youtube Link)
https://www.youtube.com/watch?v=g9-lb26qd34

### Written Report
https://docs.google.com/document/d/1SAYMxGfL8DBI5ajlhgqx22VDG2RwicjehQ-YidS94BQ/edit?tab=t.0

### Entity Diagram of MySQL Database:
<img width="800" alt="image" src="https://github.com/user-attachments/assets/8d984da4-18cd-4c70-b727-5be5fed5384a" />

### Steps to Connect to DB:

1.

```
eval "$(ssh-agent -s)"
```

2.

```
ssh-add ~/.ssh/student_ed25519
```

-   the key should be the unique path you chosen from your own laptop

3.

```
ssh -o ServerAliveInterval=30 -L 3306:localhost:3306 sanandar@mse-msci-245.uwaterloo.ca
```

