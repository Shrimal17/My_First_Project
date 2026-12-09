// Q31. Second-largest number
export {}
let numbers: number[] = [10, 45, 2, 89, 34, 7, 100, 23];

let largest: number = -Infinity;
let secondLargest: number = -Infinity;

for (let i = 0; i < numbers.length; i++) {

    if (numbers[i] > largest) {
        secondLargest = largest;
        largest = numbers[i];
    }

    else if (numbers[i] > secondLargest && numbers[i] !== largest) {
        secondLargest = numbers[i];
    }

}

if (secondLargest === -Infinity) {
    console.log("No second-largest distinct number");
} else {
    console.log("Largest Number:", largest);
    console.log("Second Largest Number:", secondLargest);
}