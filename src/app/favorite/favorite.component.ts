import { Component, effect, inject, OnInit } from '@angular/core';
import { FavoriteSongBtnComponent } from '../shared/favorite-song-btn/favorite-song-btn.component';
import { SmallSongCardComponent } from '../shared/small-song-card/small-song-card.component';
import { ReadSong } from '../service/model/song.model';
import { SongService } from '../service/song.service';
import { SongContentService } from '../service/song-content.service';

@Component({
  selector: 'app-favorite',
  standalone: true,
  imports: [FavoriteSongBtnComponent,SmallSongCardComponent],
  templateUrl: './favorite.component.html',
  styleUrl: './favorite.component.scss'
})
export class FavoriteComponent implements OnInit{

  songService = inject(SongService);
  songContentService = inject(SongContentService);

  favoriteSongs: Array<ReadSong> =[];

  constructor(){
    effect(() => {
      let addOrRemoveFavoriteSongState  = this.songService.addOrRemoveFavoriteSongSignal();
      if(addOrRemoveFavoriteSongState.status === 'OK'){
        this.songService.fetchFavoriteSongs();
      }
    });
    effect(() => {
      let favoriteSongState = this.songService.fetchFavoriteSongSignal();
      if(favoriteSongState.status === 'OK'){
        favoriteSongState.value?.forEach(favoriteSong => favoriteSong.favorite = true);
        this.favoriteSongs = favoriteSongState.value!;
      }
    })
  }


  ngOnInit(): void {
    this.songService.fetchFavoriteSongs();
  }

  onPlay(firstSong: ReadSong) {
    this.songContentService.createNewQueue(firstSong, this.favoriteSongs);
  }




}
