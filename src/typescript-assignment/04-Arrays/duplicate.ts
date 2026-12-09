// Q23. Find duplicate values
// Find and print all duplicate numbers in the following array.

let num: number[] = [1, 2, 3, 4, 2, 5, 3, 6, 1];
let duplicate: number[] = [];
let exist: number[] = [];

for (let i = 0; i< num.length; i++){
    if(exist.includes(num[i])){
        if(!duplicate.includes(num[i])) {
            duplicate.push(num[i]);
        }
    } else {
        exist.push(num[i]);
    }
}
console.log("Duplicate Numbers are: ", duplicate);