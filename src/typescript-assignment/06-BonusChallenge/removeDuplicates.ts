// Q23. Find duplicate values
// Find and print all duplicate numbers in the following array.
export {}

let num: number[] = [1, 2, 2, 3, 4, 4, 5, 5, 6];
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