//VAR is function scope or globally scoped and can be redeclared & updated

function VarExample() {
    var x = 10;
    if (true) {
        var x = 20; 
        console.log("Inside block:", x); // Outputs: 20
    }   
    console.log("Outside block:", x); // Outputs: 20
}
//VarExample();

//const is block scoped and cannot be redeclared or updated

function ConstExample() {
    const y = 10;
    if (true) {
        const y = 20; 
        console.log("Inside block:", y); // Outputs: 20
    }
    console.log("Outside block:", y); // Outputs: 10
}
//ConstExample();

//LET is block scoped and can be updated but not redeclared
//if we dont declare any prefix it will be treated as var

function LetExample() {
    let z = 10;
    if (true) {
        let z = 20; 
        console.log("Inside block:", z); // Outputs: 20
    }
    console.log("Outside block:", z); // Outputs: 10
}
//LetExample();

const fruits=["Apple","Banana","Mango"];

//push() method adds one or more elements to the end of an array and returns the new length of the array.
fruits.push("Orange"); // Allowed
console.log(fruits); // Outputs: ["Apple", "Banana", "Mango", "Orange"]

//splice() method changes the contents of an array by removing or replacing existing elements and/or adding new elements in place.
fruits.slice(1, 2); // Allowed
console.log(fruits); 

//pop() method removes the last element from an array and returns that element. This method changes the length of the array.
fruits.pop(); // Allowed
console.log(fruits); // Outputs: ["Apple", "Banana", "Mango"]

//shift () method removes the first element from an array and returns that removed element. This method changes the length of the array.
fruits.shift(); // 
console.log(fruits); // Outputs: ["Banana", "Mango"]

//unshift() method adds one or more elements to the beginning of an array and returns the new length of the array.
fruits.unshift("Strawberry"); // Allowed
console.log(fruits); // Outputs: ["Strawberry", "Banana", "Mango"]

