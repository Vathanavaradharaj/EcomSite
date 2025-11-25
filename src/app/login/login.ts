import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../api';
import { User } from '../data';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  username = '';
  password = '';

  constructor(private router: Router, private api: Api) {}

  // ---------------- LOGIN ----------------
  loginto() {
    if (!this.username || !this.password) {
      alert("Fill username & password");
      return;
    }

    // ----------- ADMIN LOGIN -----------
    if (this.username.toLowerCase() === 'admin' && this.password.toLowerCase() === 'admin') {
      const adminUser = {
        id: 'admin',
        username: 'admin',
        role: 'admin'
      };

      this.storeUser(adminUser);
      this.router.navigate(['/admin']);
      return;
    }

    // ----------- NORMAL USER LOGIN -----------
    this.api.getUsers().subscribe({
      next: (users: User[]) => {

        const user = users.find(
          u => u.username.toLowerCase() === this.username.toLowerCase()
        );

        if (!user) {
          alert("User not found! Please register.");
          return;
        }

        if (user.password !== this.password) {
          alert("Incorrect password!");
          return;
        }

        this.storeUser(user);
        this.router.navigate(['/home']);
      },

      error: err => console.error("Login error:", err)
    });
  }

  register() {
    this.router.navigate(['/register']);
  }

  // ---------------- STORAGE HANDLING ----------------
  private storeUser(user: any) {

    const id = user.id ?? user.userId ?? null;
    const role = user.role ?? 'user';

    // Save full user object
    localStorage.setItem('currentUser', JSON.stringify(user));
    sessionStorage.setItem('currentUser', JSON.stringify(user));

    // Save normalized userId
    if (id) {
      localStorage.setItem('currentUserId', id);
      sessionStorage.setItem('currentUserId', id);
    }

    // Save user role (important for guard)
    localStorage.setItem('role', role);
    sessionStorage.setItem('role', role);

    // Optional login timestamp
    sessionStorage.setItem('loginTime', Date.now().toString());
  }
}
