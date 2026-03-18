import { Routes } from '@angular/router';
import { HomeComponent } from './dashboard/home/home.component';
import { Login } from './auth/login/login';
import { Signup } from './auth/signup/signup';
import { AuthGuard } from './auth-guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, canActivate: [AuthGuard] }, 
  {
    path: 'students',
    loadChildren: () =>
      import('./dashboard/students/students.module').then(
        (m) => m.StudentsModule
      ),
  },
  {
    path: 'courses',
    loadChildren: () =>
      import('./dashboard/courses/courses.module').then(
        (m) => m.CoursesModule
      ),
  },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
];