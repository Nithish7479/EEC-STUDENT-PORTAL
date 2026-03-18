import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Auth } from '../auth';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.css'],
})
export class Signup {
  constructor(private auth: Auth, private router: Router) {}

  passwordsMismatch(form: NgForm): boolean {
    const p = form.value?.password;
    const c = form.value?.confirmPassword;
    return !!p && !!c && p !== c;
  }

  onSignup(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    if (form.value.password !== form.value.confirmPassword) {
      form.control.markAllAsTouched();
      return;
    }

    const success = this.auth.signup(form.value);

    if (success) {
      alert('Signup successful! You can now log in.');
      form.reset();
      this.router.navigate(['/login']);
    } else {
      alert('Email already exists!');
      this.router.navigate(['/login']);
    }
  }
}