import { Component, OnInit } from '@angular/core'; // TODO: Check if this import is used
import { Router } from '@angular/router'; // TODO: Check if this import is used
import { AuthService, User } from '../../../core/services/auth.service'; // TODO: Check if this import is used
import { Observable } from 'rxjs'; // TODO: Check if this import is used
// TODO: Check if this import is used
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
  currentUser$: Observable<User | null>;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.currentUser$ = this.authService.currentUser;
  }

  ngOnInit(): void {}

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
