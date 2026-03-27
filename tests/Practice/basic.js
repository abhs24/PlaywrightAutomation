
const person1=require('./basics7');

console.log("Hello World");


//datas types in js
let a=4;
console.log(a);
console.log(typeof a);

let b=4.5;
console.log(b);
console.log(typeof b);

var c="Abhie";
console.log(typeof c);

let d=true;
console.log(typeof d);

//null and undefined`

var c=a+b;
console.log(c);

console.log(!d);

//objects in js
//collection of key value pairs of properties
var person={
    firstname:"Abhie",
    lastname:"Jagtap",
    age:24,
    isEmployed:true,
    fullname : function(){
        console.log(this.firstname + " " + this.lastname);
    }
};

console.log(person.fullname());
console.log(person);
console.log(person.name);
console.log(person.age);
console.log(person.isEmployed);
person.gender='m';
console.log(person)
//checking property is present in object
console.log('age' in person); //true

//print all values in javascript object
for(let key in person)
{
    console.log(person[key]);
}


let  test= new person1("Chris","Tsetr");

console.log(test.fullname());