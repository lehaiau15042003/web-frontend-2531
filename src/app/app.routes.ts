import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import {LoginComponent} from './auth/login/login';
import {EmployeeComponent} from './features/employees/pages/employee/employee';
import {RegisterComponent} from './auth/register/register';
import {DepartmentComponent} from './features/departments/pages/department/department';
import {PositionComponent} from './features/positions/pages/position/position';
import { AuthGuard } from './core/auth-guard';

export const routes: Routes = [
    {path: '', redirectTo: 'home', pathMatch: 'full'},
    {path: 'home', component: HomeComponent, canActivate: [AuthGuard]},
    {path: 'login', component: LoginComponent},
    {path: 'register', component: RegisterComponent},
    {path: 'employee', component: EmployeeComponent, canActivate: [AuthGuard]},
    {path: 'department', component: DepartmentComponent, canActivate: [AuthGuard]},
    {path: 'position', component: PositionComponent, canActivate: [AuthGuard]},
    {path: '**', redirectTo: 'home' }
];
