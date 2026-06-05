export type AnimeStatus = 'Watching' | 'Plan to Watch' | 'Completed' | 'Dropped';

export interface AnimeEntry {
  id: string;
  user_id: string;
  title: string;
  status: AnimeStatus;
  episodes_watched: number;
  total_episodes: number; // 0 or null represents unknown
  rating: number | null; // 1-10
  notes: string | null;
  start_date: string | null; // YYYY-MM-DD
  finish_date: string | null; // YYYY-MM-DD
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export type ActivityActionType =
  | 'created'
  | 'status_change'
  | 'episode_increment'
  | 'completed'
  | 'rated'
  | 'notes_update'
  | 'deleted';

export interface Activity {
  id: string;
  user_id: string;
  anime_id: string | null;
  anime_title: string;
  action_type: ActivityActionType;
  details: string;
  created_at: string;
}

export interface WatchlistStats {
  total: number;
  watching: number;
  planToWatch: number;
  completed: number;
  dropped: number;
  episodesWatchedTotal: number;
}
