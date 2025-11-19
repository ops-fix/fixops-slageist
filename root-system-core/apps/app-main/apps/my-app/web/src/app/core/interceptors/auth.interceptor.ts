import { Injectable } from '@angular/core'; // TODO: Check if this import is used
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http'; // TODO: Check if this import is used
import { Observable } from 'rxjs'; // TODO: Check if this import is used
import { AuthService } from '../services/auth.service'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }
    return next.handle(request);
  }
}
