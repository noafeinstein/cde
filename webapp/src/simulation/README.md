# The simulation of a run

The screen that the **Simulation** button of a run's card opens: the pipeline's blocks in order, the parameters of the block
selected, the run's input and output images, and **Run chain**, which runs it again with the values changed. How people use it:
`website/docs/user-guide/running-from-the-webapp.mdx`. What a project gives to have it (`params(context)`, its `blocks`,
`stop`, `bypass`, `flag`): `qaboard/params_contract.py`, with an example in `examples/tuning-params/`.

## Files
| File | |
|---|---|
| `SimulationView.jsx` | The screen: which run and simulation are open, the values changed, starting a run and waiting for it, the windows |
| `chain.js` | What the project describes, as blocks, streams, sub-chains, and the images of a run. No React: test rules here |
| `request.js` | One run again as a batch of the commit, its history, and the page's URL |
| `BlockList.jsx`, `ListScroll.jsx` | The Blocks window |
| `BlockParams.jsx`, `MatrixTable.jsx` | The Parameters window |
| `ImagesWindow.jsx`, `StreamImages.jsx` | The images, in both places (below) |
| `imagesWindow.js` | The browser window of the images, and the channel between it and the simulation |
| `Panels.jsx`, `useFullScreen.js` | Closing the windows, how wide they are; full screen |
| `RunHeader.jsx`, `RunPickers.jsx`, `RunHistory.jsx`, `RunMetrics.jsx` | The bars at the top and bottom |
| `Palette.jsx`, `PixelIcons.jsx` | The colors and looks people pick, the drawings |
| `simulation.css`, `chrome.css`, `clean.css`, `night.css` | The look; the same for the app's sidebar and header; the white look; the night |

## The images use QA-Board's image viewer
The simulation has no viewer of its own: a feature added to `src/image-viewer/` comes here too, in **two places**.

| | The Images panel (small) | The images' window and full screen (large) |
|---|---|---|
| Component, in `ImagesWindow.jsx` | `PanelImages` | `Images`, in `ImagesPage` |
| Tools | the Tools strip at the right, icons only | a toolbar at the top, with captions |
| Histogram, regions | under the output, in the place of the input | under both images |
| Styles | `.qa-sim-docked`, `.qa-sim-side` | `.qa-sim[data-full-screen]` |

From the viewer to here:

    image-viewer/ImageViewer.jsx           a tool, defined once: in the toolbar, and in tool_groups for `outside`
      viewers/images/QaboardImageViewer.jsx  gives it the run's images, the preferences, and `outside`
        viewers/images/outside.js            the context `outside` comes from
          simulation/ImagesWindow.jsx        gives `outside`: where the tools, the values and the analysis go, and `icons`

### When you add or change something in the image viewer
1. **A tool**: put it in the toolbar and in `tool_groups`, with a `caption()`. Checked: `image-viewer/__tests__/outside.test.jsx`.
2. **Its icon**: draw it in `PixelIcons.jsx` (`small`) and name it in `icons`. Checked: `__tests__/imageTools.test.jsx`.
3. **An option of `outside`**: give it in `Images` and in `PanelImages`, and write it in the viewer's `README.md`, `index.d.ts`
   and at the top of `outside.js`. The first part is checked: `__tests__/imageTools.test.jsx`.
4. **A class** (`qiv-...`) renamed or removed: the CSS here styles many of them. Checked: `__tests__/imageTools.test.jsx`.
5. **A setting people change**: is it the same in the images' window? Saved preferences (`stores/prefs.js`) are. What the page's URL
   keeps isn't by itself: add it to the `controls` that `SimulationView.jsx` sends to the window. What a page only
   remembers (the zoom, the adjustments, the regions and the images picked) starts again there.
6. **Look at it in both places**, by day and night: no test sees that a button is cut. Skill `dev-server`, with
   `QABOARD_TUNING_RUNNER=local` and a commit of `examples/tuning-params`.

The same the other way: what only the simulation needs of the viewer goes through `outside`, so that the other pages don't change.
