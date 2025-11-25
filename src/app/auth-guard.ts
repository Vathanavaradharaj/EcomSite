import { CanActivateFn , Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
   const router = inject(Router);
   const user = localStorage.getItem('currentUser');
   const role = sessionStorage.getItem('role');
   if(!user){
 router.navigate(['/login']);
 return false;
   } 
   if(state.url.startsWith('/admin') && role !=='admin' ){
     alert('Access denied!');
     router.navigate(['/login']);
     return false;
   }
   if((['/home','cart','seller'].some(r => state.url.startsWith(r)) || state.url.startsWith('/seller'))&& role === 'admin'){
    alert('Admins must use admin account!')
    router.navigate(['/admin']);
    return false;
   }
 return true;
};
