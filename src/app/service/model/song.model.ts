export interface TitleVO {
  value?: string;
}

export interface AuthorVO{
  value?: string;
}

export interface SongBase{
  publicId?: string;
  title?: TitleVO;
  author?: AuthorVO;
}

// to save
export interface SaveSong extends SongBase{
  file?: File;
  fileContentType?: string;
  cover?: File;
  coverContentType?: string;
}

// to show
export interface ReadSong extends SongBase{
  cover?:string;
  coverContentType?: string;
  favorite: boolean;
  displayPlay: boolean;
}

// to play
export  interface SongContent extends ReadSong{
  file?: string;
  fileContentType?: string
}


