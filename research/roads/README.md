# How the roads were drawn

The three roads in `battle.yaml` (the Woronzoff road, the road from Balaclava
to Sevastopol, the road from Kadikoi to the Traktir bridge), checked on
11 December 2026.

## Sources

- **Fay, *Plan de la Chersonèse*** (published 1867; Commons dates the file
  1855) and **Bogdanovich's plan of the battle** (1876), both on Wikimedia
  Commons (`fetch.sh` downloads them). They agree on where the roads ran.
- **OpenStreetMap**, for today's roads that lie on the old lines.
- **Copernicus GLO-30** elevation, for the lie of the land where no road
  survives.

## What they showed

- **The Woronzoff road** came down the Sapouné and ran along the crest of the
  Causeway Heights past the redoubts. Today's Yalta road (67K-1) follows it.
  Drawn on today's road from where the old line began (44.552° N), with
  today's roundabout at the foot of the Sapouné replaced by one point at its
  middle.
- **The road from Balaclava through Kadikoi to the Col** is today's road
  through Kadykovka up to the Col. Drawn on it.
- **The road from Kadikoi to the Traktir bridge** crossed the Causeway
  Heights just east of Redoubt No. 4 on both plans; the site had it between
  No. 2 and No. 3 before. Drawn in three parts:
  1. Out of Kadikoi north-east to the foot of the heights (`trak_south.json`),
     where today's streets make a modern dog-leg.
  2. Up to the crest on today's Krestovskogo Street, whose bearing matches the
     plans.
  3. Across the North Valley and down to the bridge (`trak_route.json`), by
     `route.mjs` from [33.6196, 44.5332] to [33.6475, 44.5585]. The straight
     line the plans draw climbs a spur 20 m higher than the ground beside it;
     the route keeps near the line but goes round the spur and down the
     ravine (highest point 70 m instead of 79 m). Marked an estimate.

## Not drawn

Bogdanovich draws a further road across the North Valley that no other source
consulted shows.

## The fit of Bogdanovich's plan

`fit-bogdanovich.py` fits his plan to the ground by six places found on both.
It is off by 150–430 m at those places, too far to trace a road from, so the
plan was used for which way the roads ran, not for their exact course. The
fit is in `bog_affine.json`; `warp.py` lays the plan over another map with it.

## Doing it again

```sh
node tools/terrain.mjs                    # caches the elevation tile grid.mjs reads
research/roads/fetch.sh                   # → research/downloads/ (not in git)
python3 -I research/roads/fit-bogdanovich.py
node research/roads/stitch.mjs            # → new_<road>.json, the lines in battle.yaml
```

`stitch.mjs` lists the OpenStreetMap way IDs each road follows. OpenStreetMap
changes; a missing way stops it with "no way <id>". Run on 11 December 2026,
it reproduced the drawn lines exactly. `grid.mjs grid …` prints a table of
heights, and `route.mjs` finds a route across open ground.
