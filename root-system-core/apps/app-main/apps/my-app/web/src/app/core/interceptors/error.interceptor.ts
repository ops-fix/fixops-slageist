import { Injectable } from '@angular/core'; // TODO: Check if this import is used
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs'; // TODO: Check if this import is used
import { catchError } from 'rxjs/operators'; // TODO: Check if this import is used
import { Router } from '@angular/router'; // TODO: Check if this import is used
import { AuthService } from '../services/auth.service'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.authService.logout();
          this.router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }
}
