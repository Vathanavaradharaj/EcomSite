
import { Component } from '@angular/core';
import { Router, RouterOutlet} from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  constructor(private router : Router){}
  ngOnInit(){
const currentUser = localStorage.getItem('currentUser');
  if(currentUser){
    this.router.navigate(['/home'])
  }else{
     this.router.navigate(['/login']);
  }

   const loginTime = sessionStorage.getItem('loginTime');
  if (loginTime) {
    const currentTime = new Date().getTime();
    const timeDiff = currentTime - parseInt(loginTime, 10);
    console.log("currenttime "+ currentTime+ ' timediff ' + timeDiff)
  if (timeDiff > 43200000) { // 12 hours in msn //1 min = 60000
    this.logout();

    }
  }
  
  }
    logout() {
   sessionStorage.clear();
   sessionStorage.removeItem('currentUser');
   localStorage.removeItem('currentUser');
   localStorage.removeItem('role');
    this.router.navigate(['/login']);
    alert('Session expired. Please log in again.');
  }
}
