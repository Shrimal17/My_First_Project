// Create separate functions to perform addition, subtraction, 
// multiplication and division. Each function must accept two
// number parameters and return the result. 
// Call each function and print its result.

function addition(num1: number, num2: number): void {
    let sum: number = num1 + num2;

    console.log("Sum is: ", sum);
}
addition(10,20);

function subtraction(num1: number, num2: number): void {
    let subtraction = num2- num1;

    console.log("Subtraction is:", subtraction);
}
subtraction(10,25);

function multiplication(num1: number, num2: number): void {
    let multiplication = num1 * num2;

    console.log("Multiplication is:", multiplication);
}
multiplication(10,2);

function division(num1: number, num2: number): void {
    let division = num2 / num1;

    console.log("Division is:", division);
}
division(10,25);