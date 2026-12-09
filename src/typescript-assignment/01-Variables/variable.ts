//Q1 Variables and Constants
//a. Explain the difference between var, let and const.
//var -> declare variables
//let -> declare variables whose values can change 
//const -> declare constants , cannot be reassigned

//b. Declare variables for employee name, age, salary, department and employment status.
//c. Assign an appropriate TypeScript data type to each variable.
let employeeName : string = "shrimal"; //string stores text values
let empAge : number = 24;  //stores numric values
let empSalary : number = 50000;
let department : string = "IT";
let empStatus : string = "Active / Inactive";

console.log(employeeName);
console.log(empAge);
console.log(empSalary);
console.log(department);
console.log(empStatus);

//Q2. Data types
//Declare an example of each of the following TypeScript data types: string, number, boolean, any, unknown, array,
//tuple and object. Add a short comment describing each example

let isEmployed: boolean = true; //stores true or false values
let employeeData: any = "QA Engineer";  //stores any type of value 
let employeeInfo: unknown = "IT Department";  //store any value but requires type checking before use
let salaries:number[] = [25000,30000,35000];  //stores multiples values of same type
let employee: [string,number] = ["Shrimal", 25];  //Tuple: stores a fixed number of elements with specified types
let employeeDetails: {name: string; age:number} = {
    name: "shrimal",
    age:25
}; //Object: stores properties and values

// Q3. Identify and correct the errors
// Identify the errors in the code below. Rewrite the corrected code and briefly explain each correction.
// let employeeName: string = 100;
// ERROR: String type cant be a number 
// CORRECTED CODE: Let employeeName: string = sam;

// const age: number = "25";
// ERROR: number cant be double quotes
// CORRECTED CODE: const age: number = 25;

// let isActive: boolean = "true";
// ERROR: boolean value cant be in double quotes 
// CORRECTED CODE: let isActive: boolean = true;

// let salary: number = 50000;
// salary = "60000";
// ERROR: reassigning the number value cant be in double quotes
// CORRECTED CODE: salary = 60000;


// let department: string;
// console.log(department)
// ERROR: There is no value for department
// CORRECTED CODE: // let department: string: "Finance"
//                    console.log(department);

// Q4. Type inference
//Type inference means TypeScript can automatically determines the data type
// of a variable based on its initial value without need to declare the type

// For each variable below, state the data type TypeScript infers. Explain whether a value of a different data type can be
// assigned to it later.

// let name = "Sumitra"; string
// let age = 30; number
// let isActive = true; boolean
// let marks = [70, 80, 90];  Array

//It cant be assigned a different data type later because once TypeScript infers a 
//variable's type, we cannot assign a value of an incompatible type