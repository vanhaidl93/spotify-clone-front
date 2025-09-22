import { Component, effect, inject, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { User } from '../../service/model/user.model';
import { Location } from '@angular/common';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [FaIconComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {

  authService = inject(AuthService);
  location = inject(Location); 

  connectedUser: User = {email: this.authService.notConnected};

  constructor(){
    effect(() => {
      if(this.authService.fetchUserSignal().status === 'OK'){
        this.connectedUser = this.authService.fetchUserSignal().value!;
      }
    })
  }

  ngOnInit(): void {
    this.authService.fetchUser();
  }

  login():void{
    this.authService.login();
  }

  logout():void{
    this.authService.logout();
  }

  goBackward():void{
    this.location.back();
  }

  goForward():void{
    this.location.forward();
  }



}
