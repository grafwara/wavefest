/* Verbindung zur Rangliste (Supabase) – gleiches Projekt wie Blackout City.
   Der "publishable"-Key darf öffentlich im Code stehen: Die Tabelle erlaubt per
   Row Level Security nur Lesen und Eintragen.
   Bleiben die Felder leer, läuft das Spiel mit einer lokalen Rangliste (nur dieses Gerät). */
window.WF_CONFIG = {
  SUPABASE_URL: 'https://muuxtmfljnzpjjgsxvyi.supabase.co',
  SUPABASE_KEY: 'sb_publishable_bCQhVbnp6b-gyuOECiZDdQ_FP7114Ur',
  TABLE: 'wavefest_scores'
};
