// Q19. Find the largest and smallest number
// Use the following array to find the largest and smallest values. Do not use Math.max() or Math.min().
 
let numbers: number[] = [10, 45, 2, 89, 34, 7, 100, 23]
let largest: number = numbers[0];
let smallest: number = numbers[0];

for (let i = 1; i<numbers.length; i++){
    if(numbers[i] > largest){
        largest = numbers[i];
    }
    if (numbers[i] < smallest){
        smallest = numbers[i];
    }
}

console.log("Largest Number:", largest);
console.log("Smallest Number:", smallest);
