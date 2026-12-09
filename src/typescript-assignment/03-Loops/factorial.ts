// Q15. Factorial
export{}
let num: number = 5;
let factorial: number = 1;

for (let i = 1; i <= num; i++) {
    factorial = factorial * i;
}
//1x2x3x4x5 = 120
console.log("Factorial:", factorial);