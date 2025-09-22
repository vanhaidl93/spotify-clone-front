import { Component, effect, Inject, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import {FaIconLibrary, FontAwesomeModule} from '@fortawesome/angular-fontawesome';
import { fontAwesomeIcons } from './shared/font-awesome-icons';
import { NavigationComponent } from "./layout/navigation/navigation.component";
import { LibraryComponent } from "./layout/library/library.component";
import { HeaderComponent } from "./layout/header/header.component";
import { ToastService } from './service/toast.service';

import { NgbModal, NgbModalRef, NgbToastModule } from '@ng-bootstrap/ng-bootstrap';
import { PlayerComponent } from "./layout/player/player.component";
import { AuthPopupState, AuthService } from './service/auth.service';
import { AuthPopupComponent } from './layout/auth-popup/auth-popup.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FontAwesomeModule, NavigationComponent, LibraryComponent, HeaderComponent, NgbToastModule, PlayerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit{

  private faIconLibrary = inject(FaIconLibrary);
  private authService = inject(AuthService);
  private modalService = inject(NgbModal);
  
  toastService = inject(ToastService);

  private authModelRef?: NgbModalRef;

  constructor(){
    effect(()=> {
      this.openOrCloseAuthModel(this.authService.authPopupStateChangeSignal())
    },{allowSignalWrites: true});
  }
  
  ngOnInit(): void {
    this.initFontAwesome();
  }

  private initFontAwesome(){
    this.faIconLibrary.addIcons(...fontAwesomeIcons);
  }

  private openOrCloseAuthModel(state: AuthPopupState){
    if(state === 'OPEN'){
      this.openAuthPopup();
    }else if(this.authModelRef !== null && state ==='CLOSE' && this.modalService.hasOpenModals()){
      this.authModelRef?.close();
    }
  }

  private openAuthPopup(){
    this.authModelRef = this.modalService.open(AuthPopupComponent,{
      ariaDescribedBy: 'authentication-model',
      centered: true
    });

    this.authModelRef.dismissed.subscribe({
      next: () => {
        this.authService.openOrCloseAuthPopup('CLOSE');
      }
    })
    
    this.authModelRef.closed.subscribe({
      next: () => {
        this.authService.openOrCloseAuthPopup('CLOSE');
      }
    })
  }

}
