// Q26. Arrow functions
// Rewrite the following function using arrow function syntax. 
// Call it with a number and print the returned result.
// function calculateSquare(number: number): number {
// return number * number;
// }

// function calculateSquare(number: number): number {
//     return number * number;
// }

const calculateSquare = (number: number): number => {
    return number * number;
}
console.log(calculateSquare(2));