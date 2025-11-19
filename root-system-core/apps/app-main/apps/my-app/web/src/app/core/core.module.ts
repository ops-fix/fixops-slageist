import { NgModule, Optional, SkipSelf } from '@angular/core'; // TODO: Check if this import is used
import { CommonModule } from '@angular/common'; // TODO: Check if this import is used
import { HttpClientModule } from '@angular/common/http'; // TODO: Check if this import is used
// TODO: Check if this import is used
import { AuthService } from './services/auth.service'; // TODO: Check if this import is used
import { ApiService } from './services/api.service'; // TODO: Check if this import is used
import { MetricsService } from './services/metrics.service'; // TODO: Check if this import is used
import { AuthGuard } from './guards/auth.guard'; // TODO: Check if this import is used
// TODO: Check if this import is used
@NgModule({
  declarations: [],
  imports: [CommonModule, HttpClientModule],
  providers: [AuthService, ApiService, MetricsService, AuthGuard],
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    if (parentModule) {
      throw new Error('CoreModule is already loaded. Import it in the AppModule only');
    }
  }
}
