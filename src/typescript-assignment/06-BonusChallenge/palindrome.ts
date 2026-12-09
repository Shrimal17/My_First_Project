// Q29. Palindrome
// Write a program to check whether a given string is a palindrome. 
// Examples: madam and level are palindromes; hello is
// not. (Decide whether your solution should treat uppercase and 
// lowercase letters as equivalent.
// Q29. Palindrome

let word: string = "Madam";
let reversedstr: string = "";

word = word.toLowerCase();

for (let i = word.length - 1; i >= 0; i--) {
    reversedstr += word[i];
}

if (word === reversedstr) {
    console.log("Palindrome");
} else {
    console.log("Not Palindrome");
}