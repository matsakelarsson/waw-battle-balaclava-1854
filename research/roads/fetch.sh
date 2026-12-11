#!/bin/sh
# Fetches what the road research reads into ../downloads/ (kept out of git):
# today's roads from OpenStreetMap, and the two period plans from Wikimedia Commons.
set -e
D="$(dirname "$0")/../downloads"; mkdir -p "$D"
UA="battle-map-research/1.0"
Q='[out:json][timeout:60];way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|track|residential|road)$"](44.49,33.55,44.57,33.70);out geom tags;'
curl -sf -A "$UA" --max-time 90 --data-urlencode "data=$Q" https://overpass-api.de/api/interpreter -o "$D/roads.json"
curl -sf -A "$UA" -o "$D/bogdanovich-1876.jpg" "https://upload.wikimedia.org/wikipedia/commons/2/29/Battle_of_Balaklava_%28Bogdanovich_1876%29.jpg"
curl -sf -A "$UA" -o "$D/fay-chersonese.png" "https://upload.wikimedia.org/wikipedia/commons/9/98/Map_of_port_of_Balaklava_and_route_to_Sevastopol_1855.png"
ls -la "$D"
