import { CommonModule } from '@angular/common';
import { Component, OnInit, Inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Course, CourseService, Student } from '../../course';
import { AppStore } from '../../store/app.store';
import { selectAllCourses } from '../../store/course.store';
import * as CourseActions from '../../store/course.store';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.css']
})
export class StudentsComponent implements OnInit {
  toastErrors: string[] = [];

  selectedCourseCode = '';
  newStudent: Partial<Student> = {
    name: '',
    dept: '',
    cgpa: 1,
  };

  // Observable stream of courses from store
  courses$!: Observable<Course[]>;
  private currentCourses: Course[] = []; // For dropdown

  constructor(
    @Inject(Store) private store: Store<AppStore>,
    public courseService: CourseService
  ) {}

  ngOnInit() {
    // Load courses from store
    this.store.dispatch(CourseActions.loadCourses());
    // Subscribe to courses observable
    this.courses$ = this.store.select(selectAllCourses);
    // Keep a local copy for dropdown and other methods
    this.courses$.subscribe(courses => {
      this.currentCourses = courses;
    });
  }

  get courses(): Course[] {
    return this.currentCourses;
  }

  get course(): Course | null {
    if (!this.selectedCourseCode) return null;
    return this.currentCourses.find(c => c.code === this.selectedCourseCode) || null;
  }

  get collegeStudents(): Student[] {
    return this.course ? this.course.students : [];
  }

  get nextRollNo(): string {
    return this.course ? this.courseService.getNextRollNo(this.course) : '';
  }

  closeToast(): void {
    this.toastErrors = [];
  }

  onCourseChange(): void {
    // No need to call service anymore - course selection is handled locally
  }

  deleteRecord(index: number): void {
    const c = this.course;
    if (!c) return;
    this.store.dispatch(CourseActions.removeStudentFromCourse({
      courseCode: c.code,
      studentIndex: index
    }));
  }

  addStudent(form: NgForm): void {
    const c = this.course;
    if (!c) return;

    this.toastErrors = [];
    const errors: string[] = [];

    if (form.invalid) {
      form.control.markAllAsTouched();
      const fc = form.controls;
      if (fc['name']?.invalid) errors.push('Name is required.');
      if (fc['dept']?.invalid) errors.push('Department is required.');
      if (fc['cgpa']?.invalid) errors.push('CGPA is required and must be between 1 and 10.');
    }

    if (errors.length > 0) {
      this.toastErrors = errors;
      return;
    }

    const rollNo = this.courseService.getNextRollNo(c);
    const student: Student = {
      name: this.newStudent.name!.trim(),
      rollno: rollNo,
      dept: this.newStudent.dept!.trim(),
      cgpa: this.newStudent.cgpa ?? 1,
    };

    this.store.dispatch(CourseActions.addStudentToCourse({
      courseCode: c.code,
      student: student
    }));
    // Clear form after successful dispatch
    form.resetForm({ cgpa: 1 });
  }
}
