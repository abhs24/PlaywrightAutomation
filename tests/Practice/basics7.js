
//exporting class

//Created class person with constructor and method fullname
module.exports = class person
{
    age=25;

    get location()
    {
        return "India";
    }
//constructor is method which will be called when object is created
    constructor(firstname,lastname)
    {   
        this.firstname=firstname;
        this.lastname=lastname;
    }
    fullname()
    {
        console.log(this.firstname + " " + this.lastname);
    }
}
//created object of class person
//let person1 = new person("Abhie", "Jagtap")
//console.log(person1.fullname())
//console.log(person1.age);
//console.log(person1.location);
