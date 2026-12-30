# Sakura from Space

[Open the map](https://a-polle.github.io/sakura-from-space/) · [Read the study](study.pdf) · [Download the data](data/parks.csv)

Follow the cherry blossom season at 58 stations across Japan from 2018 to 2026. Pick a station and a year, then press Play or jump to the day of full bloom. For Okinawa and Amami, switch to the winter map.

The pink flowers come from observations of reference trees by the [Japan Meteorological Agency](https://www.data.jma.go.jp/sakura/data/download_ruinenchi.html). The gold arcs replay an experimental forecast for 48 stations from 2021 to 2026.

## What could the satellite see?

In Tokyo, the reference tree reached full bloom on 27 March 2022. The next usable Sentinel-2 image of nearby Yoyogi Park came a day later.

Across [30 parks and six springs](data/coverage.png), only 21 of 180 park seasons had a usable image on the station’s full-bloom date. Allowing three days on either side raised that to 91. Images from places that usually bloom earlier did little to improve the forecasts.

## Files

Open `index.html` in a browser to run the map offline. The controls and drawing code are in `map.js`. The station records, forecast estimates and two relief maps are in `data/`.

Each row in [parks.csv](data/parks.csv) covers one park on one day. Day 0 is the station’s full-bloom date. The table distinguishes a missing image from one that failed the quality checks. A usable image alone cannot tell us whether the park was in bloom.

Station dates and coordinates were adapted from [JMA observations](https://www.data.jma.go.jp/sakura/data/sakura004_07.html) and [AMeDAS](https://www.jma.go.jp/bosai/amedas/const/amedastable.json). Contains modified Copernicus Sentinel data 2018–2026. Weather data from [NOAA](https://www.ncei.noaa.gov/pub/data/ghcn/daily/) and JMA via [Open-Meteo](https://open-meteo.com/en/docs/previous-runs-api) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Maps adapted from [Natural Earth](https://www.naturalearthdata.com/) and [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

The [MIT license](LICENSE) covers the original HTML, CSS and JavaScript. It excludes the study, maps and data.
