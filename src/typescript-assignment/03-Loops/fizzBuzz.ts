// Q17. FizzBuzz Challenge

for (let i = 1; i <= 50; i++) {

    if (i % 3 === 0 && i % 5 === 0) {   //% remainder after div === 0 means num is divisible without remainder
        console.log("FizzBuzz");
    }
    else if (i % 3 === 0) {   
        console.log("Fizz");
    }
    else if (i % 5 === 0) {
        console.log("Buzz");
    }
    else {
        console.log(i);
    }

}