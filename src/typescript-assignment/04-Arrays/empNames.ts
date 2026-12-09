// Q18. Employee names
// Create an array containing five employee names. Then:
// 1. Print all employee names.
// 2. Add two new names.
// 3. Remove the last employee.
// 4. Print the total number of employees.
// 5. Check whether a particular employee exists

//Array: a variable that can store multiple values

// Create an array containing five employee names.
let empNames: string[] = ["Shrimal", "Devesh", "Dikshita", "Pooja","Zayd"];


// 2. Add two new names.
empNames.push("Qwerty", "Nick");
console.log("Employee Names:", empNames);

//push(); = add at the end of the array
//unshift(); = add at the beginning of the array

// 3. Remove the last employee.
empNames.pop();
console.log("Employee Names:", empNames);

// 4. Print the total number of employees.
console.log("Total Numbers:", empNames.length);

// 5. Check whether a particular employee exists
console.log(empNames.includes("Shrimal"));