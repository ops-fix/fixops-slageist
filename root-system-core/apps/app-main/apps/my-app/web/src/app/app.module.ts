import { NgModule } from '@angular/core'; // TODO: Check if this import is used
import { BrowserModule } from '@angular/platform-browser'; // TODO: Check if this import is used
import { BrowserAnimationsModule } from '@angular/platform-browser/animations'; // TODO: Check if this import is used
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http'; // TODO: Check if this import is used
import { RouterModule } from '@angular/router'; // TODO: Check if this import is used
// TODO: Check if this import is used
import { AppComponent } from './app.component'; // TODO: Check if this import is used
import { AppRoutingModule } from './app-routing.module'; // TODO: Check if this import is used
import { CoreModule } from './core/core.module'; // TODO: Check if this import is used
import { SharedModule } from './shared/shared.module'; // TODO: Check if this import is used
import { AuthInterceptor } from './core/interceptors/auth.interceptor'; // TODO: Check if this import is used
import { ErrorInterceptor } from './core/interceptors/error.interceptor'; // TODO: Check if this import is used
// TODO: Check if this import is used
@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    RouterModule,
    AppRoutingModule,
    CoreModule,
    SharedModule,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
