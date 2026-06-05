import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import type { AnimeEntry, Activity } from './types';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { Watchlist } from './pages/Watchlist';
import { Auth } from './pages/Auth';
import { Tv, AlertCircle } from 'lucide-react';

function App() {
  const [session, setSession] = useState<any>(null);
  const [authInitializing, setAuthInitializing] = useState(true);
  const [tab, setTab] = useState<'dashboard' | 'watchlist'>('dashboard');
  
  // Data States
  const [animeEntries, setAnimeEntries] = useState<AnimeEntry[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // PWA Install States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);

  // 1. Listen for Supabase Auth Sessions
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthInitializing(false);
    });

    // Listen to session changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthInitializing(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // 2. Listen for PWA installation prompts
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later
      setDeferredPrompt(e);
      // Update UI to show the install button
      setShowInstallBtn(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if app is already installed/running as standalone
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setShowInstallBtn(false);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // 3. Fetch Watchlist entries and Activities when session is established
  const fetchData = async () => {
    if (!session?.user) return;
    setDataLoading(true);
    setSyncError(null);

    try {
      // Fetch anime entries
      const { data: animeData, error: animeError } = await supabase
        .from('anime_entries')
        .select('*')
        .order('updated_at', { ascending: false });

      if (animeError) throw animeError;

      // Fetch recent activities
      const { data: activityData, error: activityError } = await supabase
        .from('activities')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (activityError) throw activityError;

      setAnimeEntries(animeData || []);
      setActivities(activityData || []);
    } catch (err: any) {
      console.error('Data Sync Error:', err);
      setSyncError(err.message || 'Failed to sync data with database.');
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user) {
      fetchData();
    } else {
      setAnimeEntries([]);
      setActivities([]);
    }
  }, [session]);

  // 4. Save/Update Anime Entry
  const handleSaveAnime = async (
    animeData: Omit<AnimeEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>,
    id?: string
  ) => {
    if (!session?.user) return;

    try {
      if (id) {
        // Edit Mode
        const { error } = await supabase
          .from('anime_entries')
          .update(animeData)
          .eq('id', id);
        if (error) throw error;
      } else {
        // Create Mode
        const { error } = await supabase
          .from('anime_entries')
          .insert([{ ...animeData, user_id: session.user.id }]);
        if (error) throw error;
      }
      
      // Re-fetch to sync with database triggers
      await fetchData();
    } catch (err: any) {
      console.error('Error saving anime:', err);
      throw err;
    }
  };

  // 5. Delete Anime Entry
  const handleDeleteAnime = async (id: string) => {
    if (!session?.user) return;
    if (!window.confirm('Are you sure you want to delete this anime entry from your watchlist?')) return;

    try {
      const { error } = await supabase
        .from('anime_entries')
        .delete()
        .eq('id', id);
      if (error) throw error;

      await fetchData();
    } catch (err: any) {
      console.error('Error deleting anime:', err);
      setSyncError('Failed to delete anime entry.');
    }
  };

  // 6. Quick Episode Increment
  const handleIncrementEpisode = async (entry: AnimeEntry) => {
    if (!session?.user) return;

    const newEpisodes = entry.episodes_watched + 1;
    
    // Auto-update status to Completed if episodes watched reaches total episodes
    let newStatus = entry.status;
    let finishDate = entry.finish_date;
    
    if (entry.total_episodes && entry.total_episodes > 0 && newEpisodes >= entry.total_episodes) {
      newStatus = 'Completed';
      if (!finishDate) {
        finishDate = new Date().toISOString().split('T')[0];
      }
    }

    try {
      const { error } = await supabase
        .from('anime_entries')
        .update({
          episodes_watched: newEpisodes,
          status: newStatus,
          finish_date: finishDate,
        })
        .eq('id', entry.id);

      if (error) throw error;
      await fetchData();
    } catch (err: any) {
      console.error('Increment Error:', err);
      setSyncError('Failed to update progress.');
    }
  };

  // 7. Quick Episode Decrement
  const handleDecrementEpisode = async (entry: AnimeEntry) => {
    if (!session?.user) return;
    if (entry.episodes_watched <= 0) return;

    const newEpisodes = entry.episodes_watched - 1;
    let newStatus = entry.status;
    
    // If we decrease from completion, we could prompt status change,
    // but we'll keep it simple and just decrement.
    if (newStatus === 'Completed' && entry.total_episodes && newEpisodes < entry.total_episodes) {
      newStatus = 'Watching';
    }

    try {
      const { error } = await supabase
        .from('anime_entries')
        .update({
          episodes_watched: newEpisodes,
          status: newStatus
        })
        .eq('id', entry.id);

      if (error) throw error;
      await fetchData();
    } catch (err: any) {
      console.error('Decrement Error:', err);
      setSyncError('Failed to update progress.');
    }
  };

  // 8. Logout
  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setSession(null);
    } catch (err: any) {
      console.error('Signout Error:', err);
    }
  };

  // 9. PWA Install Event Handler
  const handleInstallClick = () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult: { outcome: string }) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the PWA install prompt');
      }
      setDeferredPrompt(null);
      setShowInstallBtn(false);
    });
  };

  // Render Loading Screen while Auth initializes
  if (authInitializing) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: 'var(--bg-main)',
          gap: '1.5rem',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
            padding: '1rem',
            borderRadius: '20px',
            boxShadow: 'var(--shadow-neon)',
            animation: 'pulse 1.5s infinite',
          }}
        >
          <Tv size={48} color="#fff" />
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.5rem', letterSpacing: '0.05em' }}>
          LOADING APP...
        </h2>
        <style>{`
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.08); opacity: 0.8; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  // Render Auth screen if not logged in
  if (!session) {
    return <Auth onAuthSuccess={() => {}} />;
  }

  return (
    <div className="app-container">
      {/* Navigation Header */}
      <Header
        currentTab={tab}
        setTab={setTab}
        onLogout={handleLogout}
        deferredPrompt={deferredPrompt}
        showInstallBtn={showInstallBtn}
        onInstallClick={handleInstallClick}
        userEmail={session.user?.email}
      />

      {/* Sync Error Toast */}
      {syncError && (
        <div
          style={{
            maxWidth: '1200px',
            width: '90%',
            margin: '1rem auto 0 auto',
            background: 'rgba(255, 23, 68, 0.15)',
            border: '1px solid rgba(255, 23, 68, 0.3)',
            color: 'var(--color-dropped)',
            borderRadius: '8px',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.85rem' }}>{syncError}</span>
          </div>
          <button
            onClick={() => setSyncError(null)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-dropped)',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Page Layout */}
      <main className="main-content">
        {tab === 'dashboard' ? (
          <Dashboard
            entries={animeEntries}
            activities={activities}
            onIncrementEpisode={handleIncrementEpisode}
            setTab={setTab}
            loading={dataLoading}
          />
        ) : (
          <Watchlist
            entries={animeEntries}
            onSave={handleSaveAnime}
            onDelete={handleDeleteAnime}
            onIncrementEpisode={handleIncrementEpisode}
            onDecrementEpisode={handleDecrementEpisode}
          />
        )}
      </main>
    </div>
  );
}

export default App;
