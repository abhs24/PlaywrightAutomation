    
    
    //Var is used to declare a variable,let cannot be redeclared
    var arr = [1, 2, 3, 4, 5];

   
    console.log('Array length ', arr.length); // Output: 10
    //assigning value to array index
    arr[5] = 6;
    console.log('Array after adding element ', arr); // Output: [1, 2, 3, 4, 5, 6]

    arr.push(7);//push is used to add element at the end of array

    console.log('Array after push ', arr); // Output: [1, 2, 3, 4, 5, 6,7]

    arr.unshift(10);//unshift is used to add element at the beginning of array 

    console.log('Array after unshift ', arr); // Output: [10,1, 2, 3, 4, 5, 6,7]
arr.pop();//pop is used to remove last element from array
console.log('Array after pop ', arr);
 
arr.indexOf(3);//indexof is used to find index of element in array
console.log('Index of 3 is ', arr.indexOf(3));//2

//check if element is present in array.Important  for validation
console.log('Array contains 3: ', arr.includes(3)); // true

//sun of all elements in array
let sum = 0;

for(let i=0;i<arr.length;i++)
{
    sum =sum + arr[i];
}
console.log('Sum of all elements in array: ', sum); // true


var scores = [11, 80, 70, 60, 50];
//create new array with even numbers


let newFilterScores=scores.filter(score=>score%2==0);
console.log('New filtered scores (even numbers): ', newFilterScores);

//[2,3,4]=> [6,9,12]
var scores1 = [11, 80, 70]

let mapScores1=scores1.map(score=>score*3);
console.log('Mapped scores (each multiplied by 3): ', mapScores1);