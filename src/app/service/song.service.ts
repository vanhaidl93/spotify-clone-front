import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { computed, inject, Injectable, signal, WritableSignal } from '@angular/core';
import { ReadSong, SaveSong } from './model/song.model';
import { State } from './model/state.model';
import { environment } from '../../environments/environment';
import { catchError, map, Observable, of, single } from 'rxjs';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root'
})
export class SongService {

  private http = inject(HttpClient);
  private toastService = inject(ToastService);

  private addSong$: WritableSignal<State<SaveSong, HttpErrorResponse>> = 
    signal(State.builder<SaveSong,HttpErrorResponse>().forInit().build());
  addSongSignal = computed(() => this.addSong$()); // read-only

  private getAll$: WritableSignal<State<Array<ReadSong>,HttpErrorResponse>> = 
    signal(State.builder<Array<ReadSong>,HttpErrorResponse>().forInit().build());
  getAllSignal = computed(() => this.getAll$());

  private addOrRemoveFavoriteSong$: WritableSignal<State<ReadSong,HttpErrorResponse>> =
    signal(State.builder<ReadSong,HttpErrorResponse>().forInit().build());
  addOrRemoveFavoriteSongSignal = computed(() => this.addOrRemoveFavoriteSong$());

  private fetchFavoriteSong$: WritableSignal<State<Array<ReadSong>,HttpErrorResponse>> =
    signal(State.builder<Array<ReadSong>,HttpErrorResponse>().forInit().build());
  fetchFavoriteSongSignal = computed(() => this.fetchFavoriteSong$());

  addSong(song: SaveSong): void{
    const formData = new FormData();
    formData.append('cover',song.cover!);
    formData.append('file',song.file!);
    
    const clone = structuredClone(song);
    clone.file = undefined;
    clone.cover = undefined;
    formData.append('dto',JSON.stringify(clone));

    this.http.post<SaveSong>(`${environment.API_URL}/api/songs`,formData).subscribe({
      next: saveSong => this.addSong$.set(State.builder<SaveSong,HttpErrorResponse>().forSuccess(saveSong).build()),
      error: error => this.addSong$.set(State.builder<SaveSong,HttpErrorResponse>().forError(error).build())
    })
  }

  reset(): void {
    this.addSong$.set(State.builder<SaveSong, HttpErrorResponse>().forInit().build());
  }

  getAll():void{
    this.http.get<Array<ReadSong>>(`${environment.API_URL}/api/songs`, { withCredentials: true }).subscribe({
      next: songs => this.getAll$.set(State.builder<Array<ReadSong>,HttpErrorResponse>().forSuccess(songs).build()),
      error: error => this.getAll$.set(State.builder<Array<ReadSong>,HttpErrorResponse>().forError(error).build())
    })
  }

  search(newSearchTerm: string):Observable<State<Array<ReadSong>,HttpErrorResponse>>{
    const queryParam = new HttpParams().set('searchTerm',newSearchTerm);

    return this.http.get<Array<ReadSong>>(`${environment.API_URL}/api/songs/search`,{params: queryParam, withCredentials: true})
          .pipe(
            map(readSongs => State.builder<Array<ReadSong>,HttpErrorResponse>().forSuccess(readSongs).build()),
            catchError(error => of(State.builder<Array<ReadSong>,HttpErrorResponse>().forError(error).build()))
          );
  }

  addOrRemoveAsFavorite(favorite: boolean, publicId: string):void{
    this.http.post<ReadSong>(`${environment.API_URL}/api/songs/like`,{favorite, publicId}).subscribe({
      next: readSongUpdated =>  {
        this.addOrRemoveFavoriteSong$.set(State.builder<ReadSong,HttpErrorResponse>().forSuccess(readSongUpdated).build());
        if(readSongUpdated.favorite){
          this.toastService.show("Song added to favorite","SUCCESS");
        }else{
          this.toastService.show("Song removed from favorite",'SUCCESS');
        }
      },
      error: error => {
        this.addOrRemoveFavoriteSong$.set(State.builder<ReadSong,HttpErrorResponse>().forError(error).build());
        this.toastService.show("Error when adding song to favorite","DANGER");
      }
    })
  }

  fetchFavoriteSongs():void{
    this.http.get<Array<ReadSong>>(`${environment.API_URL}/api/songs/like`).subscribe({
      next: favoriteSongs => {
        this.fetchFavoriteSong$.set(State.builder<Array<ReadSong>,HttpErrorResponse>().forSuccess(favoriteSongs).build())
      },
      error: error => {
        this.fetchFavoriteSong$.set(State.builder<Array<ReadSong>,HttpErrorResponse>().forError(error).build())
      }
    })
  }



}
