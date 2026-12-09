// Write a program that identifies whether a given number is positive, negative or zero.
import prompt from "prompt-sync";

const input = prompt();

let num: number = Number(input("Enter a number: "));

if (num>0){
    console.log("Number is Positive");
} else if (num<0) {
    console.log("Number is Negative");
} else {
    console.log("Zero");
}