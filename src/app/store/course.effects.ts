import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, tap } from 'rxjs/operators';
import * as CourseActions from './course.store';
import { CourseService } from '../course';


@Injectable()
export class CourseEffects {
  loadCourses$!: any;
  addCourse$!: any;
  updateCourse$!: any;
  removeCourse$!: any;
  addStudentToCourse$!: any;
  removeStudentFromCourse$!: any;

  constructor(
    private actions$: Actions,
    private courseService: CourseService
  ) {
    this.loadCourses$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CourseActions.loadCourses),
        mergeMap(() => {
          const courses = this.courseService.reloadFromLocalStorage();
          return of(courses);
        }),
        map(courses => CourseActions.loadCoursesSuccess({ courses }))
      )
    );

    this.addCourse$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CourseActions.addCourse),
        tap(({ course }) => {
          this.courseService.addCourse(course);
        }),
        
        mergeMap(() => {
          const courses = this.courseService.reloadFromLocalStorage();
          return of(courses);
        }),
        map(courses => {
          return CourseActions.loadCoursesSuccess({ courses });
        })
      )
    );

    this.updateCourse$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CourseActions.updateCourse),
        tap(({ course }) =>
          this.courseService.updateCourse(course.code, course)
        ),
        
        mergeMap(() =>
          of(this.courseService.reloadFromLocalStorage()).pipe(
            map(courses => CourseActions.loadCoursesSuccess({ courses }))
          )
        )
      )
    );

    this.removeCourse$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CourseActions.removeCourse),
        tap(({ code }) => this.courseService.deleteCourse(code)),
        
        mergeMap(() =>
          of(this.courseService.reloadFromLocalStorage()).pipe(
            map(courses => CourseActions.loadCoursesSuccess({ courses }))
          )
        )
      )
    );

    this.addStudentToCourse$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CourseActions.addStudentToCourse),
        tap(({ courseCode, student }) => {
          this.courseService.addStudentToCourse(courseCode, student);
        }),
      
        mergeMap(() =>
          of(this.courseService.reloadFromLocalStorage()).pipe(
            map(courses => CourseActions.loadCoursesSuccess({ courses }))
          )
        )
      )
    );

    this.removeStudentFromCourse$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CourseActions.removeStudentFromCourse),
        tap(({ courseCode, studentIndex }) => {
          this.courseService.removeStudentFromCourse(courseCode, studentIndex);
        }),
        
        mergeMap(() =>
          of(this.courseService.reloadFromLocalStorage()).pipe(
            map(courses => CourseActions.loadCoursesSuccess({ courses }))
          )
        )
      )
    );
  }
}