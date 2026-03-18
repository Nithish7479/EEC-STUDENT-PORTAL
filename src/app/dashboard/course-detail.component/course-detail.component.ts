import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CourseService, Course, Student } from '../../course';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './course-detail.component.html',
  styleUrls: ['./course-detail.component.css'],
})
export class CourseDetailComponent implements OnInit {
  courseCode = '';
  course: Course | undefined;
  toastErrors: string[] = [];
  newStudent: Partial<Student> = {
    name: '',
    dept: '',
    cgpa: 0,
  };

  constructor(
    private route: ActivatedRoute,
    public courseService: CourseService
  ) {}

  ngOnInit(): void {
    this.courseCode = this.route.snapshot.paramMap.get('code') || '';
    if (this.courseCode) {
      this.course = this.courseService.getCourseByCode(this.courseCode);
    }
  }

  get nextRollNo(): string {
    return this.course ? this.courseService.getNextRollNo(this.course) : '—';
  }

  closeToast(): void {
    this.toastErrors = [];
  }

  addStudent(form: NgForm): void {
    if (!this.course) return;

    this.toastErrors = [];
    const errors: string[] = [];

    if (form.invalid) {
      form.control.markAllAsTouched();
      const fc = form.controls;
      if (fc['name']?.invalid) errors.push('Name is required (min 2 characters).');
      if (fc['dept']?.invalid) errors.push('Department is required (2–4 letters, e.g. CSE, EEC).');
      if (fc['cgpa']?.invalid) errors.push('CGPA is required (0–10).');
    }

    if (errors.length > 0) {
      this.toastErrors = errors;
      return;
    }

    const rollNo = this.courseService.getNextRollNo(this.course);
    const student: Student = {
      name: this.newStudent.name!.trim(),
      rollno: rollNo,
      dept: this.newStudent.dept!.trim(),
      cgpa: this.newStudent.cgpa ?? 1,
    };

    this.courseService.addStudentToCourse(this.course.code, student);
    // Reload course from service to get updated data
    this.course = this.courseService.getCourseByCode(this.courseCode)!;
    form.resetForm({ cgpa: 1 });
  }

  deleteStudent(index: number): void {
    if (!this.course) return;
    this.courseService.removeStudentFromCourse(this.course.code, index);
    this.course = this.courseService.getCourseByCode(this.courseCode) || undefined;
  }
}