import { createAction, createReducer, on, createFeatureSelector, createSelector, props } from '@ngrx/store';
import { Student } from '../course';



export const loadStudents = createAction('[Students] Load Students');
export const loadStudentsSuccess = createAction(
  '[Students] Load Students Success',
  props<{ students: Student[] }>()
);
export const addStudent = createAction('[Students] Add Student', props<{ student: Student }>());
export const updateStudent = createAction('[Students] Update Student', props<{ student: Student }>());
export const removeStudent = createAction('[Students] Remove Student', props<{ rollno: string }>());




export interface StudentState {
  students: Student[];
  loading: boolean;
}

export const initialStudentState: StudentState = {
  students: [],
  loading: false,
};


export const studentReducer = createReducer(
  initialStudentState,

  on(loadStudents, state => ({ ...state, loading: true })),

  on(loadStudentsSuccess, (state, { students }) => ({
    ...state,
    students,
    loading: false
  })),

  on(addStudent, (state, { student }) => ({
    ...state,
    students: [...state.students, student],
    loading: false
  })),

  on(updateStudent, (state, { student }) => ({
    ...state,
    students: state.students.map(s => (s.rollno === student.rollno ? student : s)),
    loading: false
  })),

  on(removeStudent, (state, { rollno }) => ({
    ...state,
    students: state.students.filter(s => s.rollno !== rollno),
    loading: false
  }))
);

export const selectStudentState = createFeatureSelector<StudentState>('students');
export const selectAllStudents = createSelector(selectStudentState, (state) => state.students);
export const selectStudentsLoading = createSelector(selectStudentState, (state) => state.loading);
export const selectStudentByRollno = (rollno: string) =>
  createSelector(selectAllStudents, (students) => students.find((s) => s.rollno === rollno));

