import { Injectable } from '@angular/core';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly usersKey = 'users';
  private readonly loggedInUserKey = 'loggedInUser';

  signup(value: User): boolean {
    const users = this.getUsers();

    const exists = users.some((u) => u.email === value.email);
    if (exists) {
      return false;
    }

    const newUser: User = {
      firstName: value.firstName,
      lastName: value.lastName,
      contactNumber: value.contactNumber,
      email: value.email,
      password: value.password,
    };

    users.push(newUser);
    this.saveUsers(users);
    return true;
  }

  login(email: string, password: string): boolean {
    const users = this.getUsers();
    const user = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return false;
    } 

    localStorage.setItem(this.loggedInUserKey, JSON.stringify(user));
    return true;
  }

  logout(): void {
    localStorage.removeItem(this.loggedInUserKey);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.loggedInUserKey);
  }

  getCurrentUser(): User | null {
    const stored = localStorage.getItem(this.loggedInUserKey);
    return stored ? (JSON.parse(stored) as User) : null;
  }

  private getUsers(): User[] {
    const stored = localStorage.getItem(this.usersKey);
    return stored ? (JSON.parse(stored) as User[]) : [];
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }
}
