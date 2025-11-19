import { NgModule, Component } from '@angular/core'; // TODO: Check if this import is used
import { CommonModule } from '@angular/common'; // TODO: Check if this import is used
import { RouterModule, Routes } from '@angular/router'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Component({
  selector: 'app-governance',
  template: `
    <div class="governance-container">
      <h2>Governance Dashboard</h2>
      <p>Platform governance features coming soon...</p>
    </div>
  `,
})
export class GovernanceComponent {}

const routes: Routes = [
  {
    path: '',
    component: GovernanceComponent,
  },
];

@NgModule({
  declarations: [GovernanceComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class GovernanceModule {}
