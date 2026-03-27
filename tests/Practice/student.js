
import person from "./Person.js";
class student extends person   {

    constructor (name, age, grade) {
        super(name, age);
        this.grade = grade;
    }


    getdetails() {
        return `Name: ${this.name}, Age: ${this.age}, Grade: ${this.grade}`;
        const parentDetails=super.getdetails();
        return `${parentDetails}, Grade: ${this.grade}`;
    }
}
export default student;