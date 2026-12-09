let empArr = [
    { empId: 101, name: "John", department: "QA", salary: 30000 },
    { empId: 102, name: "Mary", department: "HR", salary: 25000 },
    { empId: 103, name: "David", department: "Finance", salary: 40000 },
    { empId: 104, name: "Alex", department: "QA", salary: 35000 },
    { empId: 105, name: "Sarah", department: "Sales", salary: 28000 }
];
console.log("Employee Names:");
//Employee Names
for (let i = 0; i < empArr.length; i++) {
    console.log(empArr[i].name);
}
console.log(".");
console.log("Employee salary greater than 30000:");
//salary > 30000
for (let i = 0; i < empArr.length; i++) {
    if (empArr[i].salary > 30000)
    console.log(empArr[i].name, empArr[i].salary);
}
console.log(".");
console.log("Employees in the QA department:");
//QA dept
for (let i = 0; i < empArr.length; i++) {
    if (empArr[i].department === 'QA')
    console.log(empArr[i].name,"is in department" ,empArr[i].department);
}
console.log(".");
console.log("Total Salary of all Employees:");

let totalSalary:number = 0;

for (let i = 0; i < empArr.length; i++) {
    totalSalary += (empArr[i].salary);
}
    console.log("Total Salary:", totalSalary);

console.log(".");
console.log("Employee with highest salary");

let highestSalary: number = empArr[0].salary;

for (let i = 1; i < empArr.length; i++) {

    if (empArr[i].salary > highestSalary) {
        highestSalary = empArr[i].salary;
    }

}

console.log("Highest Salary:", highestSalary);