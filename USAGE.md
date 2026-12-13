# Çerçeve: Usage

[Türkçe](KULLANIM.md)

A Premiere Pro panel for the platform interface and the pixels it covers, plus safe zones, grids, presets and real Premiere guides.

## Install

1. Close Premiere.
2. Double-click `Kur.bat` in the repository folder.
3. Open Premiere: **Window › Extensions › Çerçeve**.

To uninstall, run `Kaldir.bat`. It deletes only the `%APPDATA%\Adobe\CEP\extensions\Cerceve` folder. Your presets (`%APPDATA%\Cerceve\presets.json`) and any templates written into Premiere stay where they are.

## How the guides are applied

### Apply: timeline layer (recommended, shows up immediately)

1. On the **Safe zone** tab, choose a platform: Instagram Reels, Story, TikTok or YouTube Shorts.
2. Press **Apply**. Everything in the preview goes onto the timeline as a transparent layer for the length of the sequence. It uses the top empty track, or a new track named **"Çerçeve"** if none is empty.

The layer contains the following. Each part has its own checkbox under the preview:
- **Platform interface:** the layout of the selected platform (side buttons, username, caption, bottom menu). No logos or real icons are used. You change the texts and visible elements on the **Interface** tab. The interface is drawn only on vertical sequences.
- **Dim covered area:** the area outside the safe zone is darkened.
- **Edge px measurements:** how many pixels each edge covers is written on the frame. For example, TikTok covers 240 px at the top, 660 px at the bottom and 120 px on the sides, plus a 300 px like column across the bottom 1080 px. The same numbers, with percentages, appear under the preview.
- **Profile grid crop:** Reels and TikTok show 3:4 thumbnails on the profile grid. Dashed lines mark what is cut from the top and bottom (240 px at 1080×1920).
- **Safe zone lines:** colored border lines; they can be turned off.
- **Other guide lines:** grids and helper lines (Custom tab).

When you change the platform or a setting, the layer **updates itself** within half a second, and the button reads **Update**. The "Çerçeve layer on the timeline" box on the left card holds opacity, **Hide / Show** and **Remove**. Remove also deletes the empty track the panel created.

**The layer renders into the video.** The red strip at the top reminds you; press **Remove** before export.
**Save PNG** saves the same layer as a PNG in `Documents\Cerceve`.

### Real guides (not rendered)

Premiere has no scripting API for adding guides, neither in ExtendScript/QE nor in UXP. The **Real guides** button therefore does two things:

1. It writes a template named **"Çerçeve - <name>"** into Premiere's template file (`Documents\Adobe\Premiere Pro\<version>\Profile-…\Installed Guides.guides`). The first time, a backup named `.cerceve-yedek` is made.
   Premiere reads this file **only at launch**, so the template appears in **View › Guide Templates** the next time Premiere starts.
2. It saves the same set as `Documents\Cerceve\Cerceve.guides` and copies the path to the clipboard. To use it in the current session: **View › Guide Templates › Manage Guides › Import**, then paste the path.

Guides are written in percent. Bottom and right lines are pinned to the opposite edge (`pinToOpposite`), so they land correctly at any resolution with the same aspect ratio.
To clear them, use **View › Clear Guides**. Toggle visibility with **View › Show Guides**.

## Sections

When the panel is wide it shows two columns (preview on the left, tabs on the right); when narrow, they stack. Tabs: **Safe zone · Custom · Interface**.
The **TR/EN** button in the header switches the panel language. The interface texts on the layer (for example "Takip et" / "Follow") switch too.
Under the preview you see how many pixels the safe zone takes from each edge, at the sequence's own resolution, and the usable area left.

- **Platform:** Reels, Reels ad, Story, TikTok, Shorts, All at once, and YouTube ad 16:9 and 1:1 (measured from Google's official safe-zone templates). Values are pixels at the platform's reference size (1080×1920 for vertical). Editing one switches the selection to "Custom". "Show at the same time" adds other platforms in their own colors. For horizontal video there are Action safe 5% and Title safe 10%, plus a 4:5 cover crop.
- **Grid:** rule of thirds, center cross, custom grid (columns, rows, margin %, gutter %). It can follow the safe area or the whole frame.
- **Presets:** type a name and press **Save**; choose one from the list to load it. To rename, choose it, type the new name in the box and press **Rename**. Exported `.guides` files also open in After Effects. Imported `.guides` sets are kept as they are.
- **Interface:** the texts and elements of the platform chosen on the Safe zone tab (Reels, Story, TikTok, Shorts). Only the elements that exist on that platform are listed. Changes show up on the timeline layer automatically.
- **Export:** saves the safe zone and grid as a transparent PNG in `Documents\Cerceve` (for CapCut and other editors).

The color picker has a ready palette (coral, turquoise, yellow, off-white, grey-blue, navy, purple, green), and you can pick any custom color.

## Debugging

The repository does not include a `.debug` file. If you need one, add a file named `.debug` to the `eklenti` folder with the content below and run `Kur.bat` again. This opens port 8099:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<ExtensionList>
  <Extension Id="com.bekireke.cerceve.panel">
    <HostList><Host Name="PPRO" Port="8099"/></HostList>
  </Extension>
</ExtensionList>
```

With the panel open, go to `http://localhost:8099` in Chrome and click the "Cerceve" link to open the DevTools console.

## Test checklist

1. 1080×1920 sequence → Instagram Reels → Apply. Lines on the layer should be at 220 px (top), 1500 px (bottom) and 35 / 1045 px (sides). TikTok: 240 / 1260 / 120 / 960, plus a vertical line at 780 px in the lower right.
2. 1920×1080 sequence → Title safe → 10% margins.
3. Save a preset → close and reopen Premiere → is the preset still in the list?
4. Choose a platform → Apply → switch platforms (the layer updates) → Hide → Remove.
5. Press TR/EN → panel texts and the layer's interface texts change language.
