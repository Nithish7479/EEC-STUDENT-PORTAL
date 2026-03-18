import { ActionReducerMap } from '@ngrx/store';
import { CourseState, courseReducer } from './course.store';
import { StudentState, studentReducer } from './student.store';

export interface AppStore {
  courses: CourseState;
  students: StudentState;
}


export const appReducers: ActionReducerMap<AppStore> = {
  courses: courseReducer,
  students: studentReducer 
  
};
