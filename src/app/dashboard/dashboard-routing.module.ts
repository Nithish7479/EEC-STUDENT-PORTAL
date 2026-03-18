import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { StudentsComponent } from './students/students.component';
import { CoursesComponent } from './courses/courses.component';
import { Login } from '../auth/login/login';
import { Signup } from '../auth/signup/signup';


const routes: Routes = [
  { path: '/', component: HomeComponent},
  { path: 'students', component: StudentsComponent },
  { path: 'courses', component: CoursesComponent },
  {path:'login', component:Login},
  {path:'signup', component:Signup}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule {}