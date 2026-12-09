import prompt from "prompt-sync";

const input = prompt();

let num1: number = Number(input("Enter First Number: "));
let num2: number = Number(input("Enter Second Number: "));
let num3: number = Number(input("Enter Third Number: "));

// if (num1>num2 && num1>num3) {
//     console.log("The Largest Number is:",num1);
// } else if (num2>num1 && num2>num3) {
//     console.log("The Largest Number is:",num2);
// } else {
//     console.log("The Largest Number is:",num3);
// }
console.log("The largest number is:", Math.max(num1, num2, num3));