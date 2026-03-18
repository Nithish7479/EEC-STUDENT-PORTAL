import { Injectable } from '@angular/core';
import { Student } from './course';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private students: Student[] = [];

  constructor() {
    const data = localStorage.getItem('students');
    if (data) {
      try {
        this.students = JSON.parse(data) as Student[];
      } catch {
        this.students = [];
      }
    }
  }

  private save() {
    try {
      localStorage.setItem('students', JSON.stringify(this.students));
    } catch {
      
    }
  }

  
  reloadFromLocalStorage(): Student[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const data = localStorage.getItem('students');
      if (!data) return [];

      this.students = JSON.parse(data) as Student[];
      return this.getStudents();
    } catch {
      this.students = [];
      return [];
    }
  }

  getStudents(): Student[] {
    return [...this.students];
  }

  addStudent(student: Student) {
    this.students.push(student);
    this.save();
  }


  updateStudent(rollno: string, patch: Partial<Student>) {
    const student = this.getStudentByRollno(rollno);
    if (!student) return;

    if (typeof patch.name === 'string') student.name = patch.name;
    if (typeof patch.cgpa === 'number') student.cgpa = patch.cgpa;
    if (typeof patch.dept === 'string') student.dept = patch.dept;
    
    this.save();
  }

  deleteStudent(rollno: string) {
    this.students = this.students.filter(s => s.rollno !== rollno);
    this.save();
  }

  
  getStudentByRollno(rollno: string): Student | undefined {
    return this.students.find(s => s.rollno === rollno);
  }
}
