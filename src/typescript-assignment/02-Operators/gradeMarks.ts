import prompt from "prompt-sync";

const input = prompt();

let marks: number = Number(input("Enter student Marks:")); 
let grade: string;

switch (true){
    case marks >=90 && marks <= 100:
        grade = "A";
        break;

    case marks >=80 && marks <= 89:
        grade = "B";
        break;

    case marks >=70 && marks <= 79:
        grade = "C";
        break;

    case marks >=60 && marks <= 69:
        grade = "D";
        break;
    
    default:
        grade = "Fail";
}
console.log("Student Grade:", grade);