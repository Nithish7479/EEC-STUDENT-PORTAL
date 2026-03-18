import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CoursesComponent } from './courses.component';
import { CourseDetailComponent } from '../course-detail.component/course-detail.component';
import { AuthGuard } from '../../auth-guard';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    CoursesComponent,
    CourseDetailComponent,
    RouterModule.forChild([
      {
        path: '',
        component: CoursesComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'detail/:code',
        component: CourseDetailComponent,
        canActivate: [AuthGuard],
      },
    ]),
  ],
})
export class CoursesModule {}

