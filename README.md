# Lakta لقطة

Pick a moment in a mystery film, see that one frame, name the film.
Play: https://crouch74.github.io/lakta/

## Films

Each category is a file in `movies/<cinema>/<category>.json`:

```json
{
  "cinema": "Egyptian",
  "category": "Classics",
  "films": [
    {"source":"youtube","id":"IKl1d9FjY7o","title":"سيدة القصر","english":"Lady of the Castle","year":1958,"genres":["Romance","Drama"],"length":5206,"stars":["Faten Hamama","Omar Sharif"]}
  ]
}
```

`english`, `length` (seconds) and `stars` are optional. `source` is `youtube` or `dailymotion`.

To add films, edit a file. To add a category or another cinema, add a file. Nothing else needs changing:
on every push to `main`, the Deploy workflow checks all the files, lists them in `movies/manifest.json`
and publishes the site. The game loads whatever the manifest lists. A mistake in a file stops the
deploy and leaves the live site as it was.

## Run it locally

```sh
node scripts/build-manifest.mjs
python3 -m http.server
```
