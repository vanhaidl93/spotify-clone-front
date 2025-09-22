import { Component, effect, inject, OnInit } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { SongCardComponent } from './song-card/song-card.component';
import { SongService } from '../service/song.service';
import { ToastService } from '../service/toast.service';
import { ReadSong } from '../service/model/song.model';
import { SongContentService } from '../service/song-content.service';
import { FavoriteSongCardComponent } from "./favorite-song-card/favorite-song-card.component";

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FaIconComponent, SongCardComponent, FavoriteSongCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {

  private songService = inject(SongService);
  private toastSerivce = inject(ToastService);
  private songContentService = inject(SongContentService);

  allSongs?: Array<ReadSong>;
  isLoading = false;

  constructor(){
    this.isLoading = true;
    effect(() => {
        const songsState = this.songService.getAllSignal();
        if(songsState.status === 'OK'){
          this.allSongs = this.songService.getAllSignal().value;
        }else if(songsState.status === 'ERROR'){
          this.toastSerivce.show('An error occured when fetching all songs.', 'DANGER');
        }
        this.isLoading = false;
      }
    )
  }

  onPlaySong(songToPlayFirst: ReadSong){
    this.songContentService.createNewQueue(songToPlayFirst,this.allSongs!);
  }


}
