import { Injectable } from '@angular/core'; // TODO: Check if this import is used
import { HttpClient, HttpParams } from '@angular/common/http'; // TODO: Check if this import is used
import { Observable } from 'rxjs'; // TODO: Check if this import is used
import { environment } from '../../../environments/environment'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Injectable({
  providedIn: 'root',
})
export class ApiService {
  constructor(private http: HttpClient) {}

  get<T>(path: string, params: HttpParams = new HttpParams()): Observable<T> {
    return this.http.get<T>(`${environment.apiUrl}${path}`, { params });
  }

  post<T>(path: string, body: any): Observable<T> {
    return this.http.post<T>(`${environment.apiUrl}${path}`, body);
  }

  put<T>(path: string, body: any): Observable<T> {
    return this.http.put<T>(`${environment.apiUrl}${path}`, body);
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(`${environment.apiUrl}${path}`);
  }
}
