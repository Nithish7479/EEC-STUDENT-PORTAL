import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideEffects } from '@ngrx/effects';
import { CourseEffects } from './store/course.effects';
import { StudentEffects } from './store/student.effects';

import { routes } from './app.routes';
import { tenantInterceptor } from './tenant.interceptor';
import { appReducers } from './store/app.store';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([tenantInterceptor])),
    provideStore(appReducers),
    provideEffects([CourseEffects, StudentEffects]),
    provideStoreDevtools({ maxAge: 25, logOnly: false })
  ]
};
