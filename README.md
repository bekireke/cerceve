# Çerçeve

**A free Premiere Pro panel that shows how each social platform's interface sits on top of your vertical video, and how many pixels it covers on every side.**

[Türkçe](README.tr.md) · [Usage guide](USAGE.md) · [Kullanım kılavuzu](KULLANIM.md)

![Instagram Reels, TikTok, YouTube Shorts and Instagram Story layers at 1080×1920, with the covered pixels on each edge](docs/platforms_en.png)

<sub>Left to right: Instagram Reels, TikTok, YouTube Shorts, Instagram Story (1080×1920).</sub>

Pick Instagram Reels, Story, TikTok or YouTube Shorts, press **Apply**, and a transparent layer goes onto the top track of your timeline. On it you get:

- **The platform interface:** a drawn approximation of the buttons, username, caption and menus. No logos or real app icons are used.
- **The covered area dimmed**, with **pixel measurements on each edge.** For example, TikTok at 1080×1920 covers 240 px at the top, 660 px at the bottom, 120 px on the sides, and a 300 px action column across the bottom 1080 px.
- **Safe zone lines** (optional), **grids**, rule of thirds, action/title safe and a 4:5 cover crop.
- **The profile-grid crop**: what the 3:4 profile thumbnail cuts off.

When you change the platform or any setting, the layer updates itself. The interface is available in **Turkish and English** (TR/EN button in the header).

> The layer renders into your video. Remove it before export (the panel reminds you).

## The panel

<img src="docs/panel_en.png" alt="Çerçeve panel in Premiere Pro with TikTok selected" width="620">

## Features

- Safe zones for Reels (organic and ad), Story, TikTok, Shorts, YouTube ads (16:9, 1:1) and an "all at once" strictest zone.
- Several platforms shown at once, each in its own color.
- **Real guides:** the panel writes a Premiere guide template (`.guides`). These guides are not rendered into the video. Premiere has no scripting API for guides, so the template is imported once or shows up in the menu after a restart; see [USAGE.md](USAGE.md).
- Presets saved to `%APPDATA%\Cerceve\presets.json`, plus `.guides` import and export (the files also open in After Effects).
- PNG export of the layer for use in other editors.
- Works in a narrow panel (300 px and wider).

## Requirements

- Windows, Adobe Premiere Pro 2022 or later (tested on Premiere Pro 2027).
- The panel is an unsigned CEP extension, so the installer sets `PlayerDebugMode=1`. Adobe requires this for any unsigned panel.

## Install

1. Close Premiere Pro.
2. Download this repository (Code › Download ZIP) and unzip it.
3. Double-click `Kur.bat`.
4. Open Premiere: **Window › Extensions › Çerçeve**.

To uninstall, run `Kaldir.bat`. It deletes only the `%APPDATA%\Adobe\CEP\extensions\Cerceve` folder.

## Where the numbers come from

| Platform | Source |
|---|---|
| TikTok | TikTok's official ad safe-zone template (720×1280 values scaled to 1080×1920) |
| YouTube Shorts, YouTube ads | Google's official safe-zone overlays |
| Instagram Reels ads | Meta's published 14% top / 35% bottom / 6% sides |
| Instagram Reels (organic), Story | Common community values; there is no official source |

The platforms change their apps often. Every value can be edited in the panel. If a number looks wrong, open an issue.

## Disclaimer

Çerçeve is an independent project. It is not affiliated with, endorsed by or sponsored by Adobe, Meta/Instagram, TikTok or Google/YouTube. Product names are used only to describe compatibility. The interface drawings are simplified approximations, not the platforms' artwork.

## License

[MIT](LICENSE) © 2026 Bekir Eke
