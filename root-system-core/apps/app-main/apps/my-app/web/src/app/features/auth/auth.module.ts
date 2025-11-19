import { NgModule, Component } from '@angular/core'; // TODO: Check if this import is used
import { CommonModule } from '@angular/common'; // TODO: Check if this import is used
import { RouterModule, Routes } from '@angular/router'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Component({
  selector: 'app-auth',
  template: `
    <div class="auth-container">
      <h2>Authentication</h2>
      <p>Authentication features coming soon...</p>
    </div>
  `,
})
export class AuthComponent {}

const routes: Routes = [
  {
    path: '',
    component: AuthComponent,
  },
];

@NgModule({
  declarations: [AuthComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class AuthModule {}
