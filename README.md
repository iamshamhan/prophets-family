# Family of the Prophets

A 3D sky of the prophets' family, from Adam (AS) to Muhammad ﷺ.

## Run it on your computer

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Add a video

Open `src/data/videos.json` and add an entry between the square brackets:

```json
[
  {
    "person": "musa",
    "url": "https://www.youtube.com/watch?v=VIDEO_ID",
    "title": "The story of Musa (AS)",
    "speaker": "Speaker's name"
  }
]
```

Put a comma between entries. `person` is the last part of that person's web address: `/p/musa/` is `musa`. If a link or name is wrong, the build stops and tells you which entry to fix.

## Edit a story

Stories are in `src/data/stories`. Each section needs a title, text and at least one source. If you add a verse such as `'14:37'`, run `npm run verses` to download its text. Never type or change verse text by hand.

## After a scholar has checked a story

Change `status: 'draft'` to `status: 'reviewed', reviewer: 'Their name'`. The draft label disappears. `npm run check:launch` lists the stories that still need checking.

## Family links

`src/data/people.ts` holds everyone and how they are related. A certain parent and child is `solid`. Anything with missing or uncertain names is `dotted` and needs a note that explains why.

## Checks

```
npm test
npm run typecheck
npm run e2e
```

The browser tests use Microsoft Edge.

## Credits

Quran text and translation: Noor International Center, from [QuranEnc.com](https://quranenc.com), unchanged.
