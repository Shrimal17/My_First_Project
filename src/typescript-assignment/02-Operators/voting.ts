import prompt from "prompt-sync";

const input = prompt();

let age: number = Number(input("Enter Age:")); 

if (age >= 18) {
    console.log("The person is eligible to vote");
} else 
    console.log("Not eligible, Minimum age is 18");
