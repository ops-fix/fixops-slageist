import { NgModule, Component } from '@angular/core'; // TODO: Check if this import is used
import { CommonModule } from '@angular/common'; // TODO: Check if this import is used
import { RouterModule, Routes } from '@angular/router'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Component({
  selector: 'app-compliance',
  template: `
    <div class="compliance-container">
      <h2>Compliance Dashboard</h2>
      <p>Compliance monitoring features coming soon...</p>
    </div>
  `,
})
export class ComplianceComponent {}

const routes: Routes = [
  {
    path: '',
    component: ComplianceComponent,
  },
];

@NgModule({
  declarations: [ComplianceComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class ComplianceModule {}
