import { Component, OnInit } from '@angular/core'; // TODO: Check if this import is used
import { Router, NavigationEnd } from '@angular/router'; // TODO: Check if this import is used
import { filter } from 'rxjs/operators'; // TODO: Check if this import is used
import { MetricsService } from './core/services/metrics.service'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  title = 'my-app-web';

  constructor(
    private router: Router,
    private metricsService: MetricsService
  ) {}

  ngOnInit(): void {
    this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.metricsService.recordPageView(event.urlAfterRedirects);
      }
    });
  }
}
