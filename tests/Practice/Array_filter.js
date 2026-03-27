//Create array of objects representing students with their name and score, then filter out students who are passed with score greater than or equal to 36,update passed students name to "uppercase"  and total score if Passing  students.

const students = [{name:"John", score: 40}, {name:"Jane", score: 35}, {name:"Jim", score: 50}   ];

//filter based on condition score >= 36
const passedStudents = students.filter(student => student.score >= 36);

console.log(passedStudents); // [{name:"John", score: 40}, {name:"Jim", score: 50}]

//map is used 
const upperCase=passedStudents.map (student => student.name = student.name.toUpperCase());
console.log(upperCase); // ["JOHN", "JIM"]

//reduce function is used 
const totalScore = passedStudents.reduce(function(total, student) {
    return total + student.score;
}, 0);
console.log(totalScore); // 90