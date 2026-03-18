import { CommonModule } from '@angular/common';
import { Component, OnInit, Inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { CourseService, Course } from '../../course';
import { AppStore } from '../../store/app.store';
import * as CourseActions from '../../store/course.store';
import { selectAllCourses } from '../../store/course.store';

const BATCH_PATTERN = /^\d{4}-\d{4}$/;

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.css'],
})
export class CoursesComponent implements OnInit {
  toastErrors: string[] = [];
  batchError = '';
  nameError = '';
  
  selectedCourse: Course | null = null;

  newCourse: Partial<Course> = {
    name: '',
    deptname: '',
    batch: '',
    duration: 0,
    students: [],
  };
  
  courses$!: Observable<Course[]>;
  private currentCourses: Course[] = []; 

  constructor(
    @Inject(Store) private store: Store<AppStore>,
    public courseService: CourseService
  ) { }

  ngOnInit() {
    this.store.dispatch(CourseActions.loadCourses());
    this.courses$ = this.store.select(selectAllCourses);
    this.courses$.subscribe(courses => { this.currentCourses = courses; });
  }

  
  get nextCourseCode(): string {
    const dept = this.newCourse.deptname?.trim() || '';
    return dept ? this.calculateNextCourseCode(dept) : '-';
  }

  private deptToPrefix(deptname: string): string {
    return (deptname || '').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 4) || 'CS';
  }

  private extractNumeric(code: string): number {
    const m = code.match(/\d+/);
    return m ? parseInt(m[0], 10) : 0;
  }

  private calculateNextCourseCode(deptname: string): string {
    const prefix = this.deptToPrefix(deptname);
    const deptCourses = this.currentCourses.filter(c => this.deptToPrefix(c.code) === prefix);
    const maxNum = deptCourses.length ? Math.max(...deptCourses.map(c => this.extractNumeric(c.code))) : 100;
    return `${prefix}${maxNum + 1}`;
  }

  private codeToPrefix(code: string): string {
    const m = (code || '').match(/^[A-Za-z]+/);
    return m ? m[0].toUpperCase() : '';
  }

  
  get displayCourseCode(): string {
    if (!this.selectedCourse) return this.nextCourseCode;
    const dept = (this.newCourse.deptname || '').toString().trim();
    if (!dept) return this.selectedCourse.code;
    const oldPrefix = this.codeToPrefix(this.selectedCourse.code);
    const newPrefix = this.deptToPrefix(dept);
    if (!newPrefix || newPrefix === oldPrefix) return this.selectedCourse.code;
    return this.courseService.getNextCourseCode(dept);
  }

  get formTitle(): string {
    return this.selectedCourse ? 'Edit Course' : 'Create Course';
  }

  closeToast(): void {
    this.toastErrors = [];
  }

  selectForEdit(course: Course): void {
    this.selectedCourse = course;
    this.nameError = '';
    this.batchError = '';
    this.toastErrors = [];
    this.newCourse = {
      name: course.name,
      deptname: course.deptname,
      batch: course.batch,
      duration: course.duration,
      students: course.students,
    };
  }

  clearSelection(): void {
    this.selectedCourse = null;
    this.nameError = '';
    this.batchError = '';
    this.toastErrors = [];
    this.newCourse = {
      name: '',
      deptname: '',
      batch: '',
      duration: 0,
      students: [],
    };
  }

  
  onNameChange(): void {
    const name = (this.newCourse.name || '').toString().trim();
    if (!name) {
      this.nameError = '';
      return;
    }
    const excludeCode = this.selectedCourse?.code;
    const hasDuplicate = this.currentCourses.some(
      (c) => c.name.trim().toLowerCase() === name.toLowerCase() && c.code !== excludeCode
    );
    this.nameError = hasDuplicate
      ? 'Course with same name already exists. Try a different course name.'
      : '';
  }

  onBatchChange(value: string): void {
    if (!value) return;
    const digits = value.replace(/\D/g, '');
    if (digits.length < 4) return;

    const startYearStr = digits.slice(0, 4);
    const startYear = Number(startYearStr);
    const durationYears = Number(this.newCourse.duration) || 0;

    let endYearStr = '';
    if (durationYears > 0 && !Number.isNaN(startYear)) {
      endYearStr = String(startYear + durationYears);
    } else if (digits.length >= 8) {
      endYearStr = digits.slice(4, 8);
    }

    const formatted = endYearStr ? `${startYearStr}-${endYearStr}` : `${startYearStr}-`;
    if (this.newCourse.batch !== formatted) this.newCourse.batch = formatted;
  }

  submitCourse(form: NgForm): void {

    this.toastErrors = [];
    this.batchError = '';
    this.onNameChange();
    const errors: string[] = [];

    if (form.invalid) {
      form.control.markAllAsTouched();
      const c = form.controls;
      if (c['deptname']?.invalid) errors.push('Department is required.');
      if (c['name']?.invalid) errors.push('Course name is required.');
      if (c['batch']?.invalid) errors.push('Batch is required.');
      if (c['duration']?.invalid) errors.push('Course duration is required (min 1 year).');
    }

    const batch = this.newCourse.batch?.trim() || '';
    if (batch && !BATCH_PATTERN.test(batch)) {
      this.batchError = 'Batch must be YYYY-YYYY (e.g. 2022-2026).';
      errors.push(this.batchError);
    }

    if (this.nameError) errors.push(this.nameError);

    if (errors.length > 0) {
      this.toastErrors = errors;
      form.control.markAllAsTouched();
      return;
    }

    const name = this.newCourse.name!.trim();
    const dept = this.newCourse.deptname!.trim();
    const duration = this.newCourse.duration || 4;

    if (this.selectedCourse) {
      const nextCode =
        this.deptToPrefix(dept) !== this.codeToPrefix(this.selectedCourse.code)
          ? this.calculateNextCourseCode(dept)
          : this.selectedCourse.code;
      const updatedCourse: Course = {
        ...this.selectedCourse,
        code: nextCode,
        name,
        deptname: dept,
        batch,
        duration,
      };
      this.store.dispatch(CourseActions.updateCourse({ course: updatedCourse }));
      this.clearSelection();
      form.resetForm({ duration: 0 });
    } else {
      const code = this.calculateNextCourseCode(dept);
      const newCourse: Course = {
        code,
        name,
        deptname: dept,
        batch,
        duration,
        students: [],
        totalStudents: 0,
      };
      this.store.dispatch(CourseActions.addCourse({ course: newCourse }));
      form.resetForm({ duration: 0 });
    }
  }

  deleteCourse(course: Course) {
    if (confirm(`Delete course ${course.code}?`)) {
      this.store.dispatch(CourseActions.removeCourse({ code: course.code }));
    }
  }
}
