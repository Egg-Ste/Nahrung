# Baum-Tafel einrichten (einmalig, ca. 15 Minuten)

Die Baum-Tafel zeigt live, wie weit die Bäume der Schülerinnen und Schüler gewachsen sind.
Dafür braucht die Seite einen kleinen Zwischenspeicher. Wir nutzen den kostenlosen Dienst **Supabase**
mit Serverstandort **Frankfurt (EU)**.

**Was übertragen wird:** Vorname, Lerngruppe, Stunde, Baumstufe (Zahlen), ob die Stunde abgeschlossen ist
und bei welcher Baumfrage jemand mehrere Versuche braucht.
**Was nicht übertragen wird:** Antworttexte, „Was habe ich gelernt?“, Heftseiten, Nachnamen.
Einträge, die älter als 12 Stunden sind, werden automatisch gelöscht.

> Bitte kurz mit der/dem Datenschutzbeauftragten der Schule abstimmen, bevor die Tafel mit echten Vornamen genutzt wird.

## 1. Konto und Projekt anlegen
1. Auf https://supabase.com mit „Start your project“ ein kostenloses Konto anlegen.
2. „New project“: Name z. B. `baum-tafel`, ein Datenbank-Passwort vergeben (wird später nicht gebraucht),
   **Region: Central EU (Frankfurt)**, Plan: Free. Auf „Create new project“ tippen und 1–2 Minuten warten.

## 2. Tabelle anlegen
1. Links auf **SQL Editor** tippen, dann „New query“.
2. Den folgenden Text komplett einfügen und auf **Run** tippen:

```sql
create table if not exists baeume (
  id text primary key,
  klasse text not null,
  stunde int not null,
  name text not null,
  wachstum real default 0,
  aufgaben real default 0,
  fragen int default 0,
  fragen_max int default 3,
  fertig boolean default false,
  haengt int default 0,
  aktualisiert timestamptz default now()
);
alter table baeume enable row level security;
grant select, insert, update on table baeume to anon;
create policy "lesen"    on baeume for select to anon using (true);
create policy "anlegen"  on baeume for insert to anon with check (char_length(name) <= 24);
create policy "aendern"  on baeume for update to anon using (true) with check (char_length(name) <= 24);

create or replace function baeume_aufraeumen() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from baeume where aktualisiert < now() - interval '12 hours';
  return new;
end $$;
drop trigger if exists baeume_aufraeumen on baeume;
create trigger baeume_aufraeumen after insert on baeume
  for each statement execute function baeume_aufraeumen();
```

Es sollte „Success“ erscheinen.

## 3. Zugangsdaten kopieren
1. Links auf **Project Settings** (Zahnrad) → **API Keys** (bzw. **Data API**).
2. Kopiere die **Project URL** (sieht aus wie `https://abcdefgh.supabase.co`).
3. Kopiere den **publishable key** (beginnt mit `sb_publishable_…`) bzw. bei älteren Projekten den **anon public** Key.
   Niemals den `secret`- oder `service_role`-Key verwenden!

Diese beiden Werte schickst du mir, oder du trägst sie selbst oben in `js/core.js` ein:

```js
TAFEL_URL: 'https://abcdefgh.supabase.co',
TAFEL_KEY: 'sb_publishable_…'
```

## 4. Testen
1. Auf einem iPad eine Stunde öffnen und einen Vornamen eingeben.
2. Auf deinem Gerät: Startseite → „Für Lehrkräfte“ → PIN → **Baum-Tafel öffnen**, Gruppe und Stunde wählen.
3. Der Baum sollte innerhalb weniger Sekunden erscheinen. Zeigt das iPad unten rechts am Mini-Baum ⚠️,
   blockiert vermutlich das Schul-WLAN die Adresse `*.supabase.co`.

**Hinweis:** Ein kostenloses Supabase-Projekt pausiert, wenn es 7 Tage lang nicht genutzt wurde (z. B. in den Ferien).
Dann im Supabase-Dashboard einmal auf „Restore project“ tippen.
