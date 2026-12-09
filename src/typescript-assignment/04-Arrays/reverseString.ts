// Q21. Reverse a string
// Write a program to reverse a given string without using the built-in reverse() method. 
// Example: input TypeScript fi
// output tpircSepyT.

let text: string = "TypeScript";
let reversed: string = "";

for (let i = text.length - 1; i >= 0; i--) {
    reversed = reversed + text[i];
}

console.log("Reversed String:", reversed);