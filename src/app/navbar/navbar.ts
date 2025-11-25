import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Api } from '../api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-navbar',
  imports:[CommonModule,RouterOutlet,FormsModule, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent implements OnInit {

  user: any = null;

  constructor(private router: Router, private api: Api) {}

  ngOnInit() {
    const userId = localStorage.getItem('currentUserId');

    if (userId) {
      this.api.getUserById(userId).subscribe({
        next: (data) => this.user = data,
        error: () => this.user = null
      });
    }
  }

  logout() {
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
}
