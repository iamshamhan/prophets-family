# Prophets' family sky: design

Status: approved 2027-01-01
Date: 2027-01-01

"You" is the project owner. Items marked **(my call)** were not decided by you; change any of them.

## What it is and why

A free website that shows the family of the prophets, from Adam (AS) to Muhammad ﷺ, as stars in 3D space. Visitors travel from top to bottom, and open any star to read that person's history and watch videos. It is for everyone.

## What you decided

- A website first.
- Space theme, top to bottom, stars joined by lines.
- Click or zoom into a star to open the history and details.
- The tree is laid out as a family chart with smooth curved lines, on the star sky. People are stars with plain English names, not boxes. Arabic names are in the stories.
- Each relationship has its own line, and the relationship is written on it.
- Zoom has four steps. Zoomed out: the 25 prophets in one view. Then close family, then everyone, then a short line about each person. Zooming further opens the story.
- A prophet's wives are under his name and his children under them.
- Turned down in January 2027: a drawn tree with leaves, name cards in boxes, and thin curved lines that were hard to see, and square corners.
- YouTube videos attached to each person.
- Full 3D space.

## Goals

- A first-time visitor understands how to move within a few seconds.
- Any prophet can be reached in two actions from anywhere.
- Every claim shows its source.
- It works on a normal phone.

## Not in version one (my call)

Map of places, quiz, accounts, comments, extra languages, phone app, admin page. The structure must not block adding them later.

## Must never happen

- Any picture or figure of a prophet, family member or companion. Only light, stars and lettering.
- A disputed link shown as certain.
- A story without a source, or a weak report presented as established.
- Quran text or a translation altered.
- Visitors lost in empty space with no way back.

## Ways considered

| Way | Trade-off |
|---|---|
| A. Flat star map | Fastest and clearest, but feels like a chart |
| B. Flat map with depth | Feels like space, light on phones (recommended) |
| **C. Full 3D space (you chose this)** | Most dramatic; heavier on phones and easier to get lost in |

The movement and phone rules below exist to handle C's weak points.

## The sky

```
   [Search]                          [List view]  [Sound off]

                     ✦ Adam (AS)
                     ┊
                     ✦ Nuh (AS)
                     ┊
                     ✦ Ibrahim (AS)
                   ╱   ╲
        Ismail  ✦        ✦  Ishaq
                ┊        │
         Adnan  ·        ✦  Yaqub
                │        ┊
   forefathers  ·        ✦  ...
                │
                ☾ Muhammad ﷺ

   Time rail: Adam ──●──────────────── Muhammad ﷺ
```

- Time runs downward. Branches spread out in depth and to the sides.
- Prophets are large bright stars with names always visible when near. Family members and forefathers are smaller stars, with names appearing as you get closer.
- Muhammad ﷺ is the brightest light, at the end of the journey.
- Background stars are decoration, clearly dimmer, and cannot be clicked.

### Moving around

- Scroll or swipe travels down a set path through time. This is the default, so nobody has to steer.
- Drag looks around, within limits. Pinch, or the + and - buttons, moves closer or further.
- Clicking a star flies to it and opens its story. Zooming right up to a star does the same.
- Closing the story returns to where the visitor was.
- The time rail, search and a "back to the path" button are always available.
- "Light the path" makes a person's line back to Adam (AS) glow.
- "Next" and "previous" in each story give a guided journey through the 25 prophets.

### Lines

| Line | Meaning | Word on it |
|---|---|---|
| Solid green | Father and child | Daughter. Sons have no word |
| Dashed blue | Mother and child | Mother |
| Double pink | Husband and wife | Wife |
| Long orange dashes | Other relatives | Brothers, Nephew |
| Dotted green | Descent with generations missing, or names not certain. Tapping the word explains why | Descendant |
| No line | Place in the family not established. Placed by approximate era, with a note | |

## Who is included

- The 25 prophets named in the Quran: Adam, Idris, Nuh, Hud, Salih, Ibrahim, Lut, Ismail, Ishaq, Yaqub, Yusuf, Ayyub, Shuayb, Musa, Harun, Dhul-Kifl, Dawud, Sulayman, Ilyas, Al-Yasa, Yunus, Zakariyya, Yahya, Isa (AS) and Muhammad ﷺ.
- The 21 forefathers from Abdullah to Adnan, joined with solid lines.
- Close family who matter to the stories, such as Hawwa, Hajar, Sarah, Maryam, and the parents, wives and children of Muhammad ﷺ.

Adnan to Ismail is dotted: the descent is agreed but the names are not. Names between Ibrahim and Adam are not definitive, so that stretch is dotted too. Idris stands between Adam and Nuh, where many historians place him, with a dotted line to Adam and a note that scholars differ. Isa (AS) connects through Maryam, with no father shown. Scholars' differences, such as on Dhul-Kifl or the place of Idris, are stated in the story.

## A story

Opens as a side panel on computers and a full-height sheet on phones. Each has its own web address so it can be shared.

1. Name in Arabic and English, honorific, and meaning where sourced
2. One-minute summary
3. Full story in short sections
4. Parents, spouses and children, each a link to their star
5. Quran verses: Arabic, translation and reference
6. Videos
7. Lessons
8. Sources, labelled Quran, hadith (with grading) or historical report
9. Previous and next

Small stars may have only a name, relationship, short note and source. Empty sections are hidden.

## Videos

- You choose the videos. I will not pick speakers for you.
- Each entry needs a person, YouTube link, title and speaker.
- Links live in one simple file in version one **(my call)**. An admin page is the first addition after launch.
- A video loads only when tapped, using the standard YouTube player with its controls unchanged. If it is unavailable, a link to YouTube is shown.

## Text and review

- Simple English first **(my call)**.
- I draft the stories with sources. Each is marked "draft" until a scholar you trust has checked it. Launch waits for that check.
- Verses and translations come from QuranEnc, unchanged, with publisher, source and version credited.

## Phones, access and failures

- Fewer background stars and softer effects on weaker devices. Target: 30 frames a second or better on a mid-range phone.
- List view contains the same people, links and stories without 3D. It opens automatically if 3D is unavailable.
- Everything can be reached by keyboard and screen reader, through the list view where needed.
- If a visitor's device asks for reduced motion, flights become short fades.
- No sound plays unless turned on. Version one only includes a sound button if you supply audio you have rights to use.

## How it gets made (my calls)

- Next.js and TypeScript, built to static pages, so stories are shareable, findable in search and cheap to host.
- Three.js through React Three Fiber for the 3D sky.
- People, links, stories and videos are kept as data files, separate from the 3D code. Star positions are set by hand, not by a physics layout, so the sky is the same every visit.
- Verse text is fetched when the site is built, not on each visit.
- No database, accounts or tracking in version one.

## Checks before launch

- Every relationship points to a real person; every story and relationship has a source.
- All 25 prophets are present and reachable by scroll, search, list and direct link.
- No person has a figure or portrait.
- Tested on a real phone, by keyboard, with reduced motion, and with 3D off.

## Build order

1. The 3D sky with all 25 prophets, and movement
2. Story panel, with Ibrahim (AS) complete as the example
3. List view, search, phones
4. Remaining people, stories and your videos
5. Scholar review, fixes, launch

## Left to the builder

Exact colours, type, star look, camera timing and panel layout, within the rules above.
