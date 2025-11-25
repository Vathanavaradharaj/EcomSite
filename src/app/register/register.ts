import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Location } from '../location';
import { CommonModule } from '@angular/common';
import { Api } from '../api';
import { User } from '../data';
import {RegisterUser} from '../data'


@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegistrationComponent implements OnInit {
  registerForm: FormGroup;
  states: string[] = [];
  cities: string[] = [];
  avatarList = ['/avatar1.png','/avatar2.png','/avatar3.png','/avatar4.png'];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private locationService: Location,
    private api : Api
  ) {
    this.registerForm = this.fb.group({
      fullname: [''],
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      gender: [''],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
      profileimage: [''],
      role: ['user', Validators.required],
      country: ['', Validators.required],
      otherCountry: [''],
      state: [''],
      otherState: [''],
      city: [''],
      otherCity: [''],
      termsAccpted: [false, Validators.requiredTrue]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.states = this.locationService.getStates();
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword');

    if (password !== confirmPassword?.value) {
      confirmPassword?.setErrors({ mismatch: true });
    } else {
      confirmPassword?.setErrors(null);
    }
    return null;
  }

  onCountryChange() {
    const isOther = this.registerForm.get('country')?.value === 'Others';

    if (isOther) {
      this.registerForm.get('otherCountry')?.setValidators([Validators.required]);
      this.registerForm.get('otherState')?.setValidators([Validators.required]);
      this.registerForm.get('otherCity')?.setValidators([Validators.required]);
      this.registerForm.get('state')?.clearValidators();
      this.registerForm.get('city')?.clearValidators();
    } else {
      this.registerForm.get('otherCountry')?.clearValidators();
      this.registerForm.get('otherState')?.clearValidators();
      this.registerForm.get('otherCity')?.clearValidators();
      this.registerForm.get('state')?.setValidators([Validators.required]);
      this.registerForm.get('city')?.setValidators([Validators.required]);
    }

    this.registerForm.get('otherCountry')?.updateValueAndValidity();
    this.registerForm.get('otherState')?.updateValueAndValidity();
    this.registerForm.get('otherCity')?.updateValueAndValidity();
    this.registerForm.get('state')?.updateValueAndValidity();
    this.registerForm.get('city')?.updateValueAndValidity();
  }

  onStateChange() {
    const selectedState = this.registerForm.get('state')?.value;
    this.cities = this.locationService.getCitiesByState(selectedState);
  }

 onSubmit() {
  if (this.registerForm.invalid) return;

  const f = this.registerForm.value;

  // Full registration object
  const fullUser: RegisterUser = {
    id : '',
    username: f.username,
    email: f.email,
    password: f.password,
    profileimage: f.profileimage,
    role: f.role,
    country: f.country === 'Others' ? f.otherCountry : f.country,
    state: f.country === 'Others' ? f.otherState : f.state,
    city: f.country === 'Others' ? f.otherCity : f.city,
    termsAccpted: f.termsAccpted
  };

 
  const loginUser: User = {
    id: '', 
    username: f.username,
    password: f.password,
    role: f.role
  };

  // Save login user first
  this.api.addUser(loginUser).subscribe({
    next: () => {
      // Save full registration
      this.api.registerFull(fullUser).subscribe({
        next: () => {
          alert('Registration Successful!');
          this.router.navigate(['/login']);
        },
        error: err => {
          console.error('Failed to save registration:', err);
          alert('Registration partially failed!');
        }
      });
    },
    error: err => {
      console.error('Failed to save login user:', err);
      alert('Failed to register user!');
    }
  });
}

}