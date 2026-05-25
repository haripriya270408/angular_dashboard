import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService, User } from '../../services/user.service';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class DashboardComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  users: User[] = [];
  filteredUsers: User[] = [];
  searchText = '';
  isLoading = false;
  error = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.error = '';

    this.userService
      .fetchUsers()
      .pipe(
        catchError(() => {
          this.error = 'Unable to load users from the API.';
          return of([] as User[]);
        })
      )
      .subscribe((users) => {
        this.users = users ?? [];
        this.filteredUsers = this.users;
        this.isLoading = false;
        this.searchChanged();
      });
  }

  searchChanged(): void {
    const term = this.searchText.trim().toLowerCase();
    if (!term) {
      this.filteredUsers = [...this.users];
      return;
    }

    this.filteredUsers = this.users.filter((user) => {
      const matchesUsername = (user.username ?? '').toLowerCase().includes(term);
      const matchesId = (user.id ?? '').toString().includes(term);
      return matchesUsername || matchesId;
    });
  }

  logout(): void {
    this.router.navigate(['/login']);
  }
}
