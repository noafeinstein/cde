/**
 * The simulation shows the image viewer's tools in its own places and look, in its Images panel and in the images' window.
 * What changes in the viewer must keep working in both: these tests say what else to change (../README.md).
 * Run with: cd webapp && npx vitest run src/simulation src/image-viewer
 */
import fs from 'node:fs';
import path from 'node:path';
import { useContext } from 'react';
import { act, fireEvent, render, within } from '@testing-library/react';
import OpenSeadragon from 'openseadragon';

import { ImageViewer } from '../../image-viewer/ImageViewer';
import { renderWithProviders } from '../../test-utils';
import { ImageViewerOutside } from '../../viewers/images/outside';
import { ImagesPage, PanelImages, icons } from '../ImagesWindow';

const given = [];
vi.mock('../../viewers/OutputCard', () => ({
  OutputCard: () => {
    given.push(useContext(ImageViewerOutside));
    return null;
  },
}));

// OpenSeadragon checks for canvases when it loads: jsdom has none
OpenSeadragon.supportsCanvas = true;
beforeEach(() => {
  given.length = 0;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => new Proxy({}, {
    get: (target, key) => key in target ? target[key]
      : key === 'measureText' ? () => ({ width: 10 })
      : key === 'getImageData' || key === 'createImageData' ? (...args) => {
        const [width, height] = args.slice(-2);
        return { data: new Uint8ClampedArray(4 * width * height), width, height };
      } : () => {},
    set: (target, key, value) => (target[key] = value, true),
  }));
});
afterEach(() => { vi.restoreAllMocks(); });

// signs of menus, not of tools: they're the viewer's
const not_tools = ['chevron-down'];
// Buttons that come after people added an image, or look at two of several: they have the viewer's icons until someone draws them
const to_draw = ['undo', 'grid-view'];

it.each([
  ['one image', { reference: null }],
  ['two images', {}],
  ['their difference', { defaultMode: 'difference' }],
  ['three images', { more: ['/input.png'] }],
  ['an image added', { maxImages: 4, added: ['one'] }],
])('has a drawing for each tool of the viewer: %s', async (_, props) => {
  const outside = { tools: document.createElement('div'), values: document.createElement('div'), analysis: document.createElement('div'), icons };
  const compareWith = [{ id: 'one', image: { url: '/one.png' }, label: 'one.png' }];
  render(<ImageViewer image="/new.png" reference="/reference.png" compareWith={compareWith} outside={outside} defaultShowAnalysis {...props}/>);
  await act(async () => {});
  const missing = () => [...outside.tools.querySelectorAll('.qiv-tool-group .qiv-button [data-icon], .qiv-sensor-tool > button [data-icon]')]
    .concat([...outside.analysis.querySelectorAll('.qiv-analysis-views [data-icon]')])
    .map(icon => icon.dataset.icon).filter(icon => ![...not_tools, ...to_draw].includes(icon));
  expect(outside.tools.querySelectorAll('.qiv-button').length).toBeGreaterThan(8);
  expect(missing(), 'add their drawings to `icons` in ImagesWindow.jsx and PixelIcons.jsx').toEqual([]);
  const blind = within(outside.tools).queryByText('Blind test')?.closest('button');
  if (blind && !blind.disabled) fireEvent.click(blind);
  expect(missing(), 'the same, during a blind test').toEqual([]);
});

it('gives the viewers the same options in the Images panel and in the window', async () => {
  const view = {
    output: { id: 21, test_input_path: 'street.txt' }, original: { id: 11 }, label: 'Run 1',
    images: { input: { name: 'raw', file: 'raw.png' }, output: { name: 'main', file: 'main.png' }, until: null },
    original_images: { input: null, output: { name: 'main', file: 'main.png' }, until: null },
  };
  const page = { project: 'p', commit: { id: 'abc' }, config: {}, palette: 'blue', look: 'aged', controls: {}, onControlsChange: () => {}, fullScreen: { on: false, onChange: () => {} } };
  const options_of = async element => {
    given.length = 0;
    const { unmount } = renderWithProviders(element);
    await act(async () => {});
    const options = [...new Set(given.flatMap(outside => Object.keys(outside)))].sort();
    unmount();
    return options;
  };
  const panel = await options_of(<PanelImages {...view} {...page} tools={document.createElement('div')}/>);
  const window_ = await options_of(<ImagesPage {...page} view={{ ...view, controls: {} }}/>);
  expect(panel).toContain('tools');
  expect(panel, 'an option of `outside` given in only one of Images and PanelImages (ImagesWindow.jsx)').toEqual(window_);
});

it("styles classes the viewer has: renamed there, the simulation's look would go", () => {
  const src = path.resolve(import.meta.dirname, '../..');
  const read = (folder, extension) => fs.readdirSync(path.join(src, folder)).filter(name => extension.test(name)).map(name => fs.readFileSync(path.join(src, folder, name), 'utf-8')).join('\n');
  const viewer = read('image-viewer', /\.jsx?$/);
  const styled = [...new Set([...read('simulation', /\.css$/).matchAll(/\.(qiv-[\w-]+)/g)].map(match => match[1]))];
  expect(styled.length).toBeGreaterThan(30);
  // (`qiv-label-${position}`: their start is in the code)
  const has = name => viewer.includes(name) || [...viewer.matchAll(/(qiv-[\w-]*-)\$\{/g)].some(([, start]) => name.startsWith(start));
  expect(styled.filter(name => !has(name))).toEqual([]);
});
