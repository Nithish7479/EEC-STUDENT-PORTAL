import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { DashboardRoutingModule } from './dashboard-routing.module';

import { HomeComponent } from './home/home.component';
import { StudentsComponent } from './students/students.component';
import { CoursesComponent } from './courses/courses.component';
import { CourseDetailComponent } from './course-detail.component/course-detail.component';
import { Login } from '../auth/login/login';
import { Signup } from '../auth/signup/signup';



@NgModule({
  declarations: [
    HomeComponent,

  ],
  exports: [],
  imports: [
    CommonModule,
    DashboardRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    CourseDetailComponent,
    CoursesComponent,
    Login,
    Signup
  
    
  ]
})
export class DashboardModule {}