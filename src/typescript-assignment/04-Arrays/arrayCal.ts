// Q20. Array calculations
// Use the following marks array to calculate the total marks, average marks, number of students who passed (marks ‡ 50),
// number who failed, and create a new array containing only passing marks.

let marks: number[] = [70, 85, 90, 65, 45, 95];

let total: number = 0;

for (let i = 0; i < marks.length; i++){
    total = total + marks[i];
}
console.log("Total Marks:", total);

//Average Marks
let avgMarks: number = 0;
avgMarks = total/marks.length;
console.log("Average Marks:", avgMarks);

//Number who passed over 50 marks
let pass: number = 0;
let fail: number = 0;
let passingMarks: number[] = [];

for (let i = 0; i<marks.length; i++){
    if(marks[i] >= 50){
        console.log(marks[i],"Pass");
        pass++;
        passingMarks.push(marks[i])
    } else {
        console.log(marks[i],"Fail");
        fail++;
    }
}
console.log("Total Passed:", pass);
console.log("Total Failed:", fail);
console.log("Passing Marks:", passingMarks);
