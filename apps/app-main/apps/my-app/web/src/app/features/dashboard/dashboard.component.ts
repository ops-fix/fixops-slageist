import { Component, OnInit } from '@angular/core';  // TODO: Check if this import is used
import { ApiService } from '../../core/services/api.service';  // TODO: Check if this import is used
  // TODO: Check if this import is used
export interface DashboardMetrics {
  namingComplianceRate: number;
  totalResources: number;
  violations: number;
  autoFixedIssues: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  metrics: DashboardMetrics | null = null;
  loading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadMetrics();
  }

  loadMetrics(): void {
    this.loading = true;
    this.apiService.get<DashboardMetrics>('/api/v1/metrics/dashboard')
      .subscribe({
        next: (data) => {
          this.metrics = data;
          this.loading = false;
        },
        error: (err) => {
          // eslint-disable-next-line no-console$'
'          console.error('Failed to load metrics', err);
          this.loading = false;
        }
      });
  }
}
