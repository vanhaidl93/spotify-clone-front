import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { tap } from 'rxjs';

  export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    return next(req).pipe(
      tap({
        error: (error: HttpErrorResponse) => {
          if(authService.isAuthenticated()
              && error.status ===401 
              && error.url && error.url?.includes('api/get-authenticated-user')){
              
                authService.login();
          }else if(
            !authService.isAuthenticated() 
            && error.url 
            && !error.url.endsWith('api/get-authenticated-user') 
            // just show popup to operate on song. (relate to play, like...), doesn't show modal at the intial stage.
            && !(req.method === 'GET' && error.url.endsWith('/api/songs')) // at the initial stage, fetch All songs.
          ){ 

                      authService.openOrCloseAuthPopup('OPEN');
          }
        }
      })
    );
  }
