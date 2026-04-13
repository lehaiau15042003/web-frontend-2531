import { Component } from '@angular/core';
import {FormGroup, FormControl, Validators, ReactiveFormsModule} from '@angular/forms';
import {AuthService} from '../../shared/services/auth.service';
import {CommonModule} from '@angular/common';
import {Router, RouterLink} from '@angular/router';


@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    RouterLink
  ],
  styleUrls: ['./login.css']
})
export class LoginComponent {
  frmLogin = new FormGroup({
    email: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required])
  });

  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  loginGoogle() {
    this.errorMessage = '';
    this.authService.loginWithGoogle()
      .then(() => {
        this.router.navigate(['/employee']);
      })
      .catch((err: any) => {
        this.errorMessage = this.getErrorMessage(err);
      });
  }

  submitLogin() {
    if (!this.frmLogin.valid) {
      this.frmLogin.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    const { email, password } = this.frmLogin.value;
    const loginIdentifier = email!.trim();

    if (this.isEmail(loginIdentifier)) {
      this.authService.loginWithEmail(loginIdentifier, password!)
        .then(() => {
          this.router.navigate(['/home']);
        })
        .catch((err: any) => {
          this.errorMessage = this.getErrorMessage(err);
        });
    } else {
      this.authService.loginWithUsername(loginIdentifier, password!)
        .then(() => {
          this.router.navigate(['/home']);
        })
        .catch((err: any) => {
          this.errorMessage = this.getErrorMessage(err);
        });
    }
  }

  private isEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  private getErrorMessage(error: any): string {
    const code = error?.code || error?.error?.code || '';

    switch (code) {
      case 'auth/user-not-found':
        return 'Account not found. Please check your email or username.';
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Incorrect password. Please try again.';
      case 'auth/invalid-email':
        return 'Invalid email format.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      default:
        if (error?.message) {
          if (error.message.includes('Username not found') || error.message.includes('Email not found')) {
            return 'Account not found. Please check your email or username.';
          }
          return error.message;
        }
        return 'Login failed. Please check your credentials and try again.';
    }
  }
}
