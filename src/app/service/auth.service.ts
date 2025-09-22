import { HttpClient, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { computed, inject, Injectable, signal, WritableSignal } from '@angular/core';
import { User } from './model/user.model';
import { State } from './model/state.model';
import { Location } from '@angular/common';
import {environment} from "../../environments/environment";

export type AuthPopupState = "OPEN" |"CLOSE";

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  http = inject(HttpClient);
  location = inject(Location);
  
  notConnected = 'NOT_CONNECTED';

  private fetchUser$: WritableSignal<State<User,HttpErrorResponse>> = 
    signal(State.builder<User,HttpErrorResponse>().forSuccess({email: this.notConnected}).build()); // initial value.
  fetchUserSignal = computed(() => this.fetchUser$()); 

  private authPopupStateChange$: WritableSignal<AuthPopupState> = signal('CLOSE');
  authPopupStateChangeSignal = computed(() => this.authPopupStateChange$());

  fetchUser():void{
    this.http.get<User>(`${environment.API_URL}/api/get-authenticated-user`).subscribe({
      next: user => this.fetchUser$.set(State.builder<User,HttpErrorResponse>().forSuccess(user).build()),
      error: (error: HttpErrorResponse) => {
        if(error.status === HttpStatusCode.Unauthorized && this.isAuthenticated()){
          this.fetchUser$.set(State.builder<User,HttpErrorResponse>().forSuccess({email: this.notConnected}).build());
        }else{
          this.fetchUser$.set(State.builder<User,HttpErrorResponse>().forError(error).build());
        }
      }
    })
  }

  isAuthenticated():boolean{
    if(this.fetchUser$().value){
      return this.fetchUser$().value?.email !== this.notConnected;
    }else{
      return false;
    }
  }

  login():void{
    location.href = `${location.origin}${this.location.prepareExternalUrl('oauth2/authorization/okta')}`;
  }

  logout():void{
    this.http.post(`${environment.API_URL}/api/logout`,{},{withCredentials:true}).subscribe({
        next: (response:any) => {
          this.fetchUser$.set(
            State.builder<User,HttpErrorResponse>().forSuccess({email: this.notConnected}).build());

          location.href = response.logoutUrl;
        }
      }
    )
  }

  openOrCloseAuthPopup(state: AuthPopupState){
    this.authPopupStateChange$.set(state);
  }



}
