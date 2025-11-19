import { Component } from '@angular/core'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
