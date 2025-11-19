import { Injectable } from '@angular/core'; // TODO: Check if this import is used
import { HttpClient } from '@angular/common/http'; // TODO: Check if this import is used
import { environment } from '../../../environments/environment'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Injectable({
  providedIn: 'root',
})
export class MetricsService {
  constructor(private http: HttpClient) {}

  recordPageView(url: string): void {
    if (environment.production) {
      this.http
        .post(`${environment.apiUrl}/metrics/pageview`, {
          url,
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
        })
        .subscribe();
    }
  }

  recordEvent(category: string, action: string, label?: string, value?: number): void {
    if (environment.production) {
      this.http
        .post(`${environment.apiUrl}/metrics/event`, {
          category,
          action,
          label,
          value,
          timestamp: new Date().toISOString(),
        })
        .subscribe();
    }
  }
}
