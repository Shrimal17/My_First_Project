// Q22. Count vowels
// Write a program to count the number of vowels in a given string. 
// Example: input Automation -> output 6

let input: string = "Automation";
let vowels: string = "aeiou";
let count: number = 0;

for (let i = 0; i < input.length; i++) {
    if (vowels.includes(input[i].toLowerCase())){
        count++;
    }
}
console.log("Total Vowels:", count);