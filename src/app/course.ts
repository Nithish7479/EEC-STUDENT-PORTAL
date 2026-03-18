import { Injectable } from '@angular/core';

export interface Student {
  name: string;
  rollno: string; 
  cgpa: number;
  dept: string;
}

export interface Course {
  code: string;
  name: string;
  deptname: string;
  batch: string;
  duration: number;
  students: Student[];
  totalStudents?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private courses: Course[] = [];
  selectedCourse: Course | null = null;

  constructor() {
    const data = localStorage.getItem('courses');
    if (data) {
      try {
        const arr = JSON.parse(data) as any[];
        this.courses = arr.map(c => ({
          code: c.code,
          name: c.name,
          deptname: c.deptname || '',
          batch: c.batch || '',
          duration: c.duration || 0,
          students: (c.students || []).map((s: any) => ({
            name: s.name,
            rollno:
              typeof s.rollno === 'number'
                ? `EEC/26/${s.rollno}`
                : String(s.rollno || ''),
            cgpa: s.cgpa,
            dept: s.dept
          })),
          totalStudents: (c.students ? c.students.length : 0)
        }));
      } catch {
        this.courses = [];
      }
    }
  }

  /** Get next roll number in sequence for the college (format: EEC/YEAR/N) */
  getNextRollNo(course: Course): string {
    const college = 'SRMEEC';
    const year = this.extractYearFromBatch(course.batch);
    const nextNum = course.students.length + 1;
    return `${college}/${year}/${nextNum}`;
  }

  private extractYearFromBatch(batch: string): string {
    const match = batch.match(/20(\d{2})/);
    return match ? match[1] : '26';
  }

  private save() {
    try {
      localStorage.setItem('courses', JSON.stringify(this.courses));
    } catch {
      
    }
  }

  
  reloadFromLocalStorage(): Course[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const data = localStorage.getItem('courses');
      if (!data) return [];

      const arr = JSON.parse(data) as any[];
      this.courses = arr.map(c => ({
        code: c.code,
        name: c.name,
        deptname: c.deptname || '',
        batch: c.batch || '',
        duration: c.duration || 0,
        students: (c.students || []).map((s: any) => ({
          name: s.name,
          rollno:
            typeof s.rollno === 'number'
              ? `EEC/26/${s.rollno}`
              : String(s.rollno || ''),
          cgpa: s.cgpa,
          dept: s.dept
        })),
        totalStudents: (c.students ? c.students.length : 0)
      }));
      const sorted = this.getCourses();
      return JSON.parse(JSON.stringify(sorted)) as Course[];
    } catch {
      this.courses = [];
      return [];
    }
  }

  
  getCourses(): Course[] {
    return [...this.courses].sort((a, b) => {
      const numA = this.getNumericPart(a.code);
      const numB = this.getNumericPart(b.code);
      return numA !== numB ? numA - numB : a.code.localeCompare(b.code);
    });
  }

  private getNumericPart(code: string): number {
    const match = code.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  private getPrefix(code: string): string {
    const match = code.match(/^[A-Za-z]+/);
    return match ? match[0].toUpperCase() : '';
  }

  getNextCourseCode(deptname: string): string {
    const prefix = (deptname || '').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 4) || 'CS';
    const deptCourses = this.courses.filter((c) => this.getPrefix(c.code) === prefix);
    const maxNum = deptCourses.length
      ? Math.max(...deptCourses.map((c) => this.getNumericPart(c.code)))
      : 100;
    return `${prefix}${maxNum + 1}`;
  }

  hasCourseWithName(name: string, excludeCode?: string): boolean {
    const n = name.trim().toLowerCase();
    return this.courses.some(
      (c) => c.name.trim().toLowerCase() === n && c.code !== excludeCode
    );
  }

  addCourse(course: Course) {
    const cloned: Course = {
      ...course,
      students: [...(course.students || [])],
      totalStudents: course.students?.length ?? 0,
    };
    this.courses.push(cloned);
    this.save();
  }

  updateCourse(code: string, patch: Partial<Course>) {
    const idx = this.courses.findIndex((c) => c.code === code);
    if (idx === -1) return;
    const course = this.courses[idx];
    let nextCode = course.code;
    if (typeof patch.code === 'string') {
      const trimmed = patch.code.trim();
      if (trimmed && trimmed !== code) {
        const exists = this.courses.some((c) => c.code !== code && c.code === trimmed);
        if (!exists) nextCode = trimmed;
      }
    }
    this.courses[idx] = {
      ...course,
      code: nextCode,
      name: typeof patch.name === 'string' ? patch.name : course.name,
      deptname: typeof patch.deptname === 'string' ? patch.deptname : course.deptname,
      batch: typeof patch.batch === 'string' ? patch.batch : course.batch,
      duration: typeof patch.duration === 'number' ? patch.duration : course.duration,
      students: [...(course.students || [])],
      totalStudents: course.students?.length ?? 0,
    };
    this.save();
  }

  deleteCourse(code: string) {
    this.courses = this.courses.filter((c) => c.code !== code);
    if (this.selectedCourse?.code === code) this.selectedCourse = null;
    this.save();
  }

  selectCourse(course: Course) {
    this.selectedCourse = course;
  }

  getSelectedCourse(): Course | null {
    return this.selectedCourse;
  }

  getCourseByCode(code: string): Course | undefined {
    return this.courses.find(c => c.code === code);
  }

  addStudentToCourse(courseCode: string, student: Student) {
    const idx = this.courses.findIndex((c) => c.code === courseCode);
    if (idx === -1) return;
    const course = this.courses[idx];
    const newStudents = [...(course.students || []), student];
    this.courses[idx] = {
      ...course,
      students: newStudents,
      totalStudents: newStudents.length,
    };
    this.save();
  }

  removeStudentFromCourse(courseCode: string, index: number) {
    const idx = this.courses.findIndex((c) => c.code === courseCode);
    if (idx === -1) return;
    const course = this.courses[idx];
    if (index < 0 || index >= (course.students?.length ?? 0)) return;
    const newStudents = [...(course.students || [])];
    newStudents.splice(index, 1);
    this.courses[idx] = {
      ...course,
      students: newStudents,
      totalStudents: newStudents.length,
    };
    this.save();
  }
}