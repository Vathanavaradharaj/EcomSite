import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Login } from './login/login';
import { Cart } from './cart/cart';
import { Admin } from './admin/admin';
import { authGuard } from './auth-guard';
import { SellerComponent} from './seller/seller';
import { RegistrationComponent } from './register/register';


export const routes: Routes = [
    { path: 'home', component: Home , canActivate:[authGuard] },
    {path :'login', component: Login},
    {path : 'seller', component: SellerComponent},
    {path : 'cart', component:Cart , canActivate:[authGuard]},
    {path : 'admin', component:Admin , canActivate:[authGuard]},
 { path : 'register', component: RegistrationComponent },

    {path:'', redirectTo:'login', pathMatch:'full'},
    {path: '**', redirectTo:'login'},
   
];
