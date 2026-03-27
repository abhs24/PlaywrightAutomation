//compare actual values only value not type
console.log(5=='5'); // true 

//compare actual values only value not type and data type
console.log(5==='5'); // false

//int:how would put assetion ?is it == or ===
//it depends on what you want to compare, if you want to compare only values then you can use == but if you want to compare values and data type then you should use ===

//Int:What is difference between null and undefined?
//null is an assignment value, it means that a variable has been declared but has not been assigned a value yet. It is an intentional absence of any object value.
//undefined  indicates that a variable has not been assigned a value.

let a="null";
console.log(a); // null 
let b;
console.log(b); // undefined

