// Q30. Prime number
// Write a program to check whether a given number is prime. 
// Consider edge cases such as 0, 1 and negative numbers
export{};

let num: number = 7;
let isPrime: boolean = true;

if (num <= 1) {
    isPrime = false;
} else {

    for (let i = 2; i < num; i++) {

        if (num % i === 0) {
            isPrime = false;
            break;
        }

    }
}

if (isPrime) {
    console.log(num, "is a Prime Number");
} else {
    console.log(num, "is Not a Prime Number");
}