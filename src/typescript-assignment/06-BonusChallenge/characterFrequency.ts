export{}
// Q33. Character Frequency

let text: string = "automation";

let frequency: { [key: string]: number } = {};

for (let i = 0; i < text.length; i++) {

    let char: string = text[i];

    if (char === " ") {
        continue;
    }

    if (frequency[char] === undefined) {
        frequency[char] = 1;
    } else {
        frequency[char]++;
    }
}

console.log(frequency);
