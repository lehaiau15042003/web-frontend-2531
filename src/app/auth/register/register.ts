import { Component, inject } from '@angular/core';
import {FormBuilder, Validators, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {CommonModule} from '@angular/common';
import {AuthService} from '../../shared/services/auth.service';
import { Firestore, doc, setDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ]
})
export class RegisterComponent {
  private firestore = inject(Firestore);

  registerForm: FormGroup;
  loading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
  ) {
    this.registerForm = this.fb.group(
      {
        name: ['', [Validators.required]],
        username: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9_]+$/)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]]
      },
      {
        validators: this.matchPasswords
      }
    );
  }


  matchPasswords(group: FormGroup) {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { notMatch: true };
  }

  async onRegister() {
    if (this.registerForm.invalid) return;

    const { name, username, email, password } = this.registerForm.value;

    try {
      this.loading = true;
      const user = await this.authService.registerWithEmail(name, email, password);

      await setDoc(doc(this.firestore, 'Users', user.uid), {
        username: username,
        email: email,
        name: name,
        createdAt: new Date()
      });

      this.loading = false;
      await this.router.navigate(['/login']);
    } catch (error: any) {
      this.loading = false;
      if (error.code === 'auth/email-already-in-use') {
        this.errorMessage = 'Email already in use';
      } else {
        this.errorMessage = 'Register failed.';
      }
    }
  }

}
