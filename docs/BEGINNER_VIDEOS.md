# 🎬 Beginner Videos — where to put the videos

Home → Basic words → **🎬 סרטוני מתחילים**. Six playlists, one video each, per learning language.
A playlist whose file is missing shows **בקרוב** and cannot be played. Once its file exists, it becomes
playable automatically on the next build/deploy. You never need to edit code.

## Where to place videos

```
apps/web/public/videos/beginner/en/
apps/web/public/videos/beginner/es/
apps/web/public/videos/beginner/fr/
```

The folder is the language being **learned**: English learners get `/en/`, Spanish `/es/`, French `/fr/`.

## Exact accepted filenames

| Playlist | File |
|---|---|
| 🦁 חיות | `animals.mp4` |
| 🎨 צבעים | `colors.mp4` |
| 👥 כינויי גוף | `pronouns.mp4` |
| 📦 מיקום ויחסים | `positions.mp4` |
| 🍎 פירות וירקות | `fruit-vegetables.mp4` |
| 🏠 בית ומטבח | `home-kitchen.mp4` |

Lowercase, exactly as written. Any other file name in these folders **fails the build** with a
message listing the accepted names, so a typo never silently hides a video. Hidden files such as
`.DS_Store` and `.gitkeep` are ignored.

## Example

To add the Spanish Animals video:

```
apps/web/public/videos/beginner/es/animals.mp4
```

Then rebuild/deploy (`npm run build`, then deploy as usual). Spanish → חיות is now playable.

## How it works (short)

- At build time (and on every `npm run dev`), `apps/web/videoManifest.ts` scans
  `public/videos/beginner/{en,es,fr}/` and gives the app the list of files that exist
  (`virtual:ready-beginner-videos`). There is no hand-maintained list.
- **▶ הפעל הכל** plays only the videos that exist, in playlist order, and moves on by itself.
  It is disabled when none exist.
- Watching a video to the end marks it **✓ נצפה** ("3 / 6 נצפו"). This is stored locally in
  `ready.beginnerVideos.v1`. Watched is **not** learned. It never affects `learnedBefore()`, the
  guaranteed prior, FSRS/review, mission coverage, Core30 or word progress.

## Adding a new playlist later

1. Add one entry to `apps/web/src/features/beginnerVideos/beginnerPlaylists.ts`:
   `id`, `slug` (which becomes the file name `{slug}.mp4`), `icon`, `order` and `title` (`he` / `en`).
   `vocabularyIds` is optional.
2. Add its row to the table above.
3. Drop `{slug}.mp4` into the language folders and rebuild.
