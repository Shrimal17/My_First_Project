// Q25. Function with optional parameters
// Create a function that accepts employee name (required), 
// department (required) and designation (optional). Print the
// employee information. 
// Call the function both with and without the optional designation
export{}
function employeeData(name: string, department: string, designation?: string): void {

    console.log("Employee Name:", name);
    console.log("Department:", department);
    console.log("Designation:", designation);
}

// With optional parameter
employeeData("Shrimal", "IT", "Engineer");
console.log("==========================");
// Without optional parameter
employeeData("John", "HR");