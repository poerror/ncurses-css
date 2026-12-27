# ncurses-css

Pure CSS that turns web pages into old-school text interfaces, in the style of
[`dialog`](https://invisible-island.net/dialog/) and the Linux kernel's `menuconfig`.

[**Live demo**](https://poerror.github.io/ncurses-css) · [**menuconfig in the browser**](https://poerror.github.io/ncurses-css/examples/menuconfig.html)

![Dialog boxes styled with ncurses-css](docs/screenshot.png)

- No JavaScript and no runtime dependencies, under 2 kB gzipped
- The widgets you know from `dialog`: msgbox, yesno, menu, checklist, radiolist, inputbox, gauge, textbox
- Real HTML controls underneath, with visible keyboard focus
- Three color themes, and CSS variables to make your own

## Install

```sh
npm install ncurses-css
```

```js
import 'ncurses-css';
```

Or copy [`dist/ncurses.min.css`](dist/ncurses.min.css) into your project and link it:

```html
<link rel="stylesheet" href="ncurses.min.css">
```

The stylesheet also styles `body`, headings, links and paragraphs, and it uses
short class names such as `.box` and `.btn`. It is meant to style a whole page,
not to be mixed with another CSS framework.

## Usage

Every widget is a `.box` with a `.content` inside:

```html
<div class="box">
  <div class="content">
    <span class="title">msgbox</span>
    Hello world!
    <div class="buttons">
      <button class="btn active">OK</button>
      <button class="btn">Cancel</button>
    </div>
  </div>
</div>
```

`.active` marks the default button or menu item. Use `<dialog class="box">` for a modal.

Put any of these inside `.content`:

```html
<!-- menu -->
<ul class="menu">
  <li class="active"><a href="#">First</a></li>
  <li><a href="#">Second</a></li>
</ul>

<!-- checklist; for a radiolist use class="radiolist" and type="radio" -->
<ul class="checklist">
  <li><label><input type="checkbox" checked> Networking support</label></li>
</ul>

<!-- input, select or textarea -->
<div class="input-group">
  <label for="host">Hostname</label>
  <input type="text" id="host">
</div>

<!-- gauge, --value is 0 to 100 -->
<div class="gauge" role="progressbar" aria-label="Installing"
     aria-valuenow="42" aria-valuemin="0" aria-valuemax="100" style="--value: 42"></div>

<!-- scrollable text -->
<pre class="textbox" tabindex="0">...</pre>
```

`<header class="backtitle">` is the title line at the top of the screen.

## Themes

The default is the classic blue screen. Set `data-nc-theme` for another one:

```html
<html data-nc-theme="blackbg"> <!-- or "mono" -->
```

Or change the variables yourself. The full list is in
[`_themes.scss`](src/sass/_themes.scss).

```css
:root {
  --nc-screen-bg: #005f5f;
  --nc-box-width: 480px;
}
```

## Browser support

Current versions of Chrome, Edge, Firefox and Safari. The CSS uses custom
properties and `:has()`.

## Development

```sh
npm install
npm run build
```

`dist` is committed, so run the build before you commit a change in `src`.
Issues and pull requests are welcome.

## License

[ISC](LICENSE)
