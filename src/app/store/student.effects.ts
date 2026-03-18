import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, tap } from 'rxjs/operators';

import * as StudentActions from './student.store';
import { StudentService } from '../student.service';


@Injectable()
export class StudentEffects {
  loadStudents$!: any;
  addStudent$!: any;
  updateStudent$!: any;
  removeStudent$!: any;

  constructor(
    private actions$: Actions,
    private studentService: StudentService
  ) {
    this.loadStudents$ = createEffect(() =>
      this.actions$.pipe(
        ofType(StudentActions.loadStudents),
        mergeMap(() => {
          const students = this.studentService.reloadFromLocalStorage();
          return of(students);
        }),
        map(students => StudentActions.loadStudentsSuccess({ students }))
      )
    );

    this.addStudent$ = createEffect(() =>
      this.actions$.pipe(
        ofType(StudentActions.addStudent),
        tap(({ student }) => this.studentService.addStudent(student)),
        mergeMap(() => {
          const students = this.studentService.reloadFromLocalStorage();
          return of(students);
        }),
        map(students => StudentActions.loadStudentsSuccess({ students }))
      )
    );

    this.updateStudent$ = createEffect(() =>
      this.actions$.pipe(
        ofType(StudentActions.updateStudent),
        tap(({ student }) => this.studentService.updateStudent(student.rollno, student)),
        mergeMap(() => {
          const students = this.studentService.reloadFromLocalStorage();
          return of(students);
        }),
        map(students => StudentActions.loadStudentsSuccess({ students }))
      )
    );

    this.removeStudent$ = createEffect(() =>
      this.actions$.pipe(
        ofType(StudentActions.removeStudent),
        tap(({ rollno }) => this.studentService.deleteStudent(rollno)),
        mergeMap(() => {
          const students = this.studentService.reloadFromLocalStorage();
          return of(students);
        }),
        map(students => StudentActions.loadStudentsSuccess({ students }))
      )
    );
  }
}
