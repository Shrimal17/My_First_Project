import prompt from "prompt-sync";

const input = prompt();

let num: number = Number(input("Enter a number: "));

if (num % 2 === 0){
    console.log("The number is Even");
} else {
    console.log("The number is Odd");
}
