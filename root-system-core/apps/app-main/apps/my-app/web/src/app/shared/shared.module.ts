import { NgModule } from '@angular/core'; // TODO: Check if this import is used
import { CommonModule } from '@angular/common'; // TODO: Check if this import is used
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; // TODO: Check if this import is used
import { RouterModule } from '@angular/router'; // TODO: Check if this import is used
// TODO: Check if this import is used
import { HeaderComponent } from './components/header/header.component'; // TODO: Check if this import is used
import { FooterComponent } from './components/footer/footer.component'; // TODO: Check if this import is used
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component'; // TODO: Check if this import is used
// TODO: Check if this import is used
@NgModule({
  declarations: [HeaderComponent, FooterComponent, LoadingSpinnerComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HeaderComponent,
    FooterComponent,
    LoadingSpinnerComponent,
  ],
})
export class SharedModule {}
