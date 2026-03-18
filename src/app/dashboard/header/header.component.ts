import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Auth } from '../../auth/auth';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent {
  menuOpen = false;

  constructor(private router: Router, public auth: Auth) {}

  get currentUserName(): string {
    const user = this.auth.getCurrentUser();
    if (!user) return 'Guest';
    const full = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
    return full || user.email?.split('@')[0] || 'User';
  }

  get currentUserEmail(): string {
    const user = this.auth.getCurrentUser();
    return user?.email ?? 'Not signed in';
  }

  navigateTo(path: 'login' | 'signup'): void {
    this.router.navigate(['/' + path]);
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  logout(): void {
    this.auth.logout();
    this.menuOpen = false;
    this.router.navigate(['/login']);
  }
}