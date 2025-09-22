import { Component, EventEmitter, input, OnInit,Output,output } from '@angular/core';
import { ReadSong } from '../../service/model/song.model';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { animate, style, transition, trigger } from '@angular/animations';


@Component({
  selector: 'app-song-card',
  standalone: true,
  imports: [FontAwesomeModule],
  templateUrl: './song-card.component.html',
  styleUrl: './song-card.component.scss',
  animations:[
    trigger(
      'inOutAnimatiom',
      [
        transition(
          ':enter',
          [
            style({transform: 'translateY(10px)',opacity:0}),
            animate('.2s ease-out',
              style({transform: 'translateY(0px)',opacity:1})
            )
          ]
        ),
        transition(
          ':leave',
          [
            style({transform: 'translateY(0px)',opacity:0}), // initial style
            animate('.2s ease-in',
              style({transform: 'translateY(10px)',opacity:1}) // the animation step, 0.2s ease-in.  
            )
          ]
        ),
      ]
    )
  ]
})
export class SongCardComponent implements OnInit {

  song = input.required<ReadSong>();
  songToPlay = output<ReadSong>();
  // @Output() songToPlay = new EventEmitter<ReadSong>()

  songDisplay: ReadSong = {favorite: false, displayPlay: false} 


  ngOnInit(): void {
    this.songDisplay = this.song();
  }

  onHoverPlay(displayIcon: boolean):void{
    this.songDisplay.displayPlay = displayIcon;
  }

  onPlay(){
    this.songToPlay.emit(this.songDisplay);
  }
}
