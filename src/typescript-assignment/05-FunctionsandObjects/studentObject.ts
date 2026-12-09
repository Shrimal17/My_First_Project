// Q27. Student object
// Create a student object with student ID, name, age, marks and 
// passed status. Print all properties and update the
// student's marks.

let student = {
    S_ID: "12345",
    name: "Shrimal",
    age: 24,
    marks: 98,
    passStatus: true
};

console.log(student);
console.log("**Updated Marks**");
//update marks
student.marks = 100;
console.log(student);