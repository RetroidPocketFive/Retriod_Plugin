# Retriod Plugin

Local stream providers for Nuvio.

## Providers

- **Internet Archive** — public-domain and openly licensed movie files.
- **Videasy.ws** — movie and TV page checker.
- **EmbedWave.cc** — movie and TV page checker.
- **Nexa** — movie and TV page checker.
- **PonTv** — movie page checker.
- **MovieLair** — movie page checker.
- **Watched.cx** — movie page checker.
- **1Waves** — movie page checker.

## Direct-playback behavior

The seven added providers are conservative direct-link detectors. They fetch the public title page and return a stream only when the page response itself exposes a direct HLS (.m3u8), MP4 (.mp4), or DASH (.mpd) URL. They do not return the provider's HTML page as if it were a video, and they do not decrypt player payloads, bypass DRM, or defeat access controls.

Some of these sites may expose only an iframe/player page or protected/dynamically generated media. In those cases the provider intentionally returns no stream. The providers have been registered in the manifest, but their live direct-playback availability still needs to be tested in Nuvio.

## Install

In Nuvio, open **Settings → Content & Discovery → Plugins → Add Repository** and add:

`https://raw.githubusercontent.com/RetroidPocketFive/Retriod_Plugin/main/manifest.json`

Enable the providers you want to test.
