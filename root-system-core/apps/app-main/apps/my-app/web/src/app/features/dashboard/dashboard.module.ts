import { NgModule } from '@angular/core'; // TODO: Check if this import is used
import { CommonModule } from '@angular/common'; // TODO: Check if this import is used
import { RouterModule, Routes } from '@angular/router'; // TODO: Check if this import is used
import { SharedModule } from '../../shared/shared.module'; // TODO: Check if this import is used
// TODO: Check if this import is used
import { DashboardComponent } from './dashboard.component'; // TODO: Check if this import is used
import { MetricsWidgetComponent } from './components/metrics-widget/metrics-widget.component'; // TODO: Check if this import is used
// TODO: Check if this import is used
const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
  },
];

@NgModule({
  declarations: [DashboardComponent, MetricsWidgetComponent],
  imports: [CommonModule, SharedModule, RouterModule.forChild(routes)],
})
export class DashboardModule {}
