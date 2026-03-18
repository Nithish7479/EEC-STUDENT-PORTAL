import { createAction, createReducer, on, createFeatureSelector, createSelector, props } from '@ngrx/store';
import { Course, Student } from '../course';

export const loadCourses = createAction('[Courses] Load Courses');
export const loadCoursesSuccess = createAction(
  '[Courses] Load Courses Success',
  props<{ courses: Course[] }>()
);

export const addCourse = createAction('[Courses] Add Course', props<{ course: Course }>());
export const updateCourse = createAction('[Courses] Update Course', props<{ course: Course }>());
export const removeCourse = createAction('[Courses] Remove Course', props<{ code: string }>());
export const addStudentToCourse = createAction(
  '[Courses] Add Student to Course',
  props<{ courseCode: string; student: Student }>()
);
export const removeStudentFromCourse = createAction(
  '[Courses] Remove Student from Course',
  props<{ courseCode: string; studentIndex: number }>()
);


export interface CourseState {
  courses: Course[];
  loading: boolean;
}


export const initialCourseState: CourseState = {
  courses: [],
  loading: false,
};
// reducer
export const courseReducer = createReducer(
  initialCourseState,

  on(loadCourses, state => ({ ...state, loading: true })),

  on(loadCoursesSuccess, (state, { courses }) => ({
    ...state,
    courses,
    loading: false
  })),

  on(addCourse, (state, { course }) => ({
    ...state,
    courses: [...state.courses, course],
    loading: false
  })),

  on(updateCourse, (state, { course }) => {
    const newCourses = state.courses.map(c => (c.code === course.code ? course : c));
    return { ...state, courses: newCourses, loading: false };
  }),

  on(removeCourse, (state, { code }) => {
    const newCourses = state.courses.filter(c => c.code !== code);
    return { ...state, courses: newCourses, loading: false };
  }),

  on(addStudentToCourse, (state, { courseCode, student }) => {
    const newCourses = state.courses.map(c => {
      if (c.code === courseCode) {
        const updated = { ...c };
        updated.students = [...updated.students, student];
        return updated;
      }
      return c;
    });
    return { ...state, courses: newCourses };
  }),

  on(removeStudentFromCourse, (state, { courseCode, studentIndex }) => {
    const newCourses = state.courses.map(c => {
      if (c.code === courseCode) {
        const updated = { ...c };
        updated.students = updated.students.filter((_, i) => i !== studentIndex);
        return updated;
      }
      return c;
    });
    return { ...state, courses: newCourses };
  })
);


export const selectCourseState = createFeatureSelector<CourseState>('courses');
export const selectAllCourses = createSelector(selectCourseState, state => state.courses);
export const selectCoursesLoading = createSelector(selectCourseState, state => state.loading);
export const selectCourseByCourseCode = (courseCode: string) =>
  createSelector(selectAllCourses, courses => courses.find(c => c.code === courseCode));
export const selectTotalStudents = createSelector(selectAllCourses, courses =>
  courses.reduce((sum, c) => sum + c.students.length, 0)
);

