var c=true;
if(c)
{
console.log("true");
}
else
{
console.log("false");
}


// display 1st 3 number which are divisible by 2  and 5 from 1 to 100
//== is comparater & = is assignment
let count = 0;
for (let i = 1; i <= 100; i++) {
  if (i % 2 === 0 && i % 5 === 0) {
    console.log(i);
    count++;
  }
  if (count === 3) {
    break;
  }
}