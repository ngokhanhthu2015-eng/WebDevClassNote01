# Rina's Garden: Build a Bouquet

Slide deck: https://canva.link/uslqdy8nzsgjsid

## 1. Project Overview

**Rina's Garden: Build a Bouquet** is a small pixel-art game where you make your own bouquet. It continues the floriography theme from my midterm, *Rina's Garden*, and connects to my dream of opening a flower shop one day.

The game has three steps:

| Step | What the player does |
|---|---|
| 01 Pick flowers | Picks five stems from a rolling flower cart: rose, calla lily, peony, daffodil, lily of the valley and tulip. Flowers can be picked more than once. |
| 02 Wrap bouquet | Chooses a wrapping paper: lavender, kraft or sage. |
| 03 Complete | Ties the ribbon and sees the finished bouquet as a keepsake card. |

### Who It Is For

- Anyone who wants a calm little game when they are stressed.
- Flower lovers.
- My ultimate goal: a creative, interactive website for my future flower shop.

### Project Goals

- Turn the idea of making a bouquet into a simple, playful game.
- Design the whole experience in Figma first, then build it in code.
- Use JavaScript so the page reacts to what the player chooses.
- Make it work on desktop, tablet and phone screens.

## 2. Design Process

I designed the UI/UX in **Figma** before coding. I made six frames: a desktop version (1120px wide) and a phone version (390px wide) of each of the three screens.

- **Colour palette:** cream background, dark green header and buttons, and lavender panels.
- **Fonts:** *Pixelify Sans* for headings, buttons and flower names, to match the pixel-art flowers, and *IBM Plex Mono* for small text.
- **Pictures:** I didn't draw the flowers by hand. I used Canva and Figma to turn flower photos into six pixel-art PNGs. The cart, shelves, wrapping paper, bow and keepsake border are drawn as SVGs in Figma.

## 3. Technologies Used

- **HTML5:** the structure of all three screens.
- **CSS3:** layout (CSS Grid and Flexbox), positioning, CSS variables, a keyframe animation and media queries.
- **JavaScript:** remembers the player's choices and updates the page.
- **Google Fonts:** Pixelify Sans and IBM Plex Mono.
- **Figma:** UI/UX design, and the SVG artwork.

## 4. Project Files

```
Final/
├── index.html        ← all 3 screens
├── css/style.css     ← all the styling
├── js/script.js      ← the game logic
├── img/flowers/      ← the 6 pixel flowers
├── img/scene/        ← SVG artwork exported from Figma
└── README.md         ← this documentation
```

## 5. HTML: Three Screens on One Page

All three screens are in one `index.html`, each in its own `<section>`. Screens 2 and 3 start hidden.

```html
<section class="screen" id="screen-pick"> ... </section>
<section class="screen is-hidden" id="screen-wrap"> ... </section>
<section class="screen is-hidden" id="screen-done"> ... </section>
```

Each flower button has a `data-flower` attribute, so JavaScript knows which flower was clicked:

```html
<button class="flower-button" type="button" data-flower="rose" aria-label="Add a rose">
  <span class="flower-name">Rose</span><span class="plus">+</span>
</button>
```

## 6. JavaScript: Remembering the Flowers, in Order

This was the most challenging part. The page has to remember **which** flowers the player picked and **in what order**, and HTML and CSS cannot do that on their own.

I solved it with an **array**:

```js
let bouquet = []

function handleAddFlower(event) {
  const flower = event.currentTarget.dataset.flower

  if (bouquet.length < MAX_STEMS) {
    bouquet.push(flower)
    render()
  }
}

function handleUndo() {
  bouquet.pop()
  render()
}
```

### Explanation

- `bouquet` starts as an empty list.
- `dataset.flower` reads the `data-flower` value from the button that was clicked, for example `"rose"`.
- `push` adds the flower to the **end** of the list, so the list remembers the order. After picking rose, peony and tulip, it is `['rose', 'peony', 'tulip']`.
- `pop` removes the **last** flower, which is always the newest one. That is how **Undo** works.
- After every change, `render()` redraws the page from the list. This is the "one function that draws the page" pattern from Week 10.

`render()` also locks the **Wrap bouquet** button until there are five stems, and stops adding flowers once the bouquet is full.

## 7. Showing and Hiding Screens with classList

To move between screens, JavaScript adds or removes the `is-hidden` class:

```js
if (isCurrent) {
  screenEl.classList.remove('is-hidden')
} else {
  screenEl.classList.add('is-hidden')
}
```

```css
.is-hidden {
  display: none !important;
}
```

The same loop also highlights the current step in the header.

## 8. Putting the Flowers Inside the Paper

The player can pick any five flowers, so the bouquet cannot be one finished image. It is built from layers, like a sandwich:

1. the back of the paper
2. the flowers
3. the front of the paper, which covers the stems
4. the bow, on the last screen only

JavaScript decides **which** flowers appear:

```js
for (let i = 0; i < bouquet.length; i++) {
  const flower = bouquet[i]
  stemsHTML += `<img class="stem stem-${i + 1}" src="img/flowers/${flower}.png" alt="${flowerNames[flower]}">`
}
```

CSS decides **where** each one goes. The first flower picked gets place 1, the second gets place 2, and so on:

```css
.stem-1 { --x: 107.5; --y: 111.5; --tall: 153; --turn: -15deg; z-index: 2; }
.stem-2 { --x: 146.7; --y: 164.8; --tall: 148; --turn: 9deg;   z-index: 5; }
```

### Explanation

- `--x` and `--y` set the middle of the flower, `--tall` sets its height, and `--turn` sets how much it leans.
- `z-index` sets which flower is in front.
- A `clip-path` hides any stem or leaf that would poke out from under the paper.
- Choosing a different paper swaps the paper pictures, for example `paper-back-kraft.svg`.

## 9. CSS Animation: The Ribbon Pop

When the bouquet is finished, the bow pops in:

```css
@keyframes pop {
  from { transform: scale(0.4); }
  70%  { transform: scale(1.15); }
  to   { transform: scale(1); }
}

.ribbon {
  transform-origin: 50% 78%;
  animation: pop 0.4s ease;
}
```

### Explanation

- The bow starts at 40% of its size, grows a little too big (115%), then settles at its normal size. Going slightly too big is what makes it feel bouncy.
- The ribbon picture is as big as the whole bouquet, with the bow near the bottom. `transform-origin: 50% 78%` makes it grow from the bow's knot, so the bow stays in place.
- The last screen is hidden with `display: none`. When JavaScript shows it, the animation starts, so the bow pops every time a bouquet is finished.
- The same `pop` animation is used when a new flower lands in the tray.
- A `prefers-reduced-motion` media query turns animations off for people who ask their computer for less motion.

## 10. CSS Variables and Scaling the Pictures

Like my midterm, the colours are CSS variables in `:root`:

```css
:root {
  --cream: #faf4e4;
  --green-dark: #253a2c;
  --lavender: #ede3f1;
  --pixel: 'Pixelify Sans', sans-serif;
  --mono: 'IBM Plex Mono', monospace;
}
```

I also used a variable to resize the pictures. `--px` is the size of one Figma pixel, and every size inside a picture is multiplied by it:

```css
.cart {
  --px: 1.3333px;
  height: calc(390 * var(--px));
}
```

On phones, `--px` changes to fit the screen width, so the whole cart resizes from one line.

## 11. Responsive Design: Media Queries

```css
@media (max-width: 1099px) {
  /* one column: title, picture, then panel */
}

@media (max-width: 767px) {
  /* phone: hide the header steps, smaller text and buttons */
}
```

- **Desktop:** the picture is on the left, with the title and panel on the right, using `grid-template-areas`.
- **Tablet and phone:** everything stacks into one column, following my phone frames in Figma.

## 12. Classes This Project Uses

| Class topic | Where it is used |
|---|---|
| Week 4: Positioning and Flexbox | The layered cart and bouquet, and the buttons |
| Week 6: Media Queries | The tablet and phone layouts |
| Week 7: Keyframe Animations | The ribbon pop |
| Week 7: CSS Variables | Colours, fonts and `--px` |
| Week 9: Arrays and `for` loops | The `bouquet` list |
| Week 10: DOM and Event Listeners | `addEventListener` and `render()` |
| Week 10: classList and `data-` attributes | Switching screens, and knowing which flower was clicked |

## 13. Accessibility

- Every interactive part is a real `<button>`, so it works with a keyboard.
- Flower buttons have labels for screen readers, such as "Add a rose".
- When the screen changes, keyboard focus moves to the new heading.
- The hint under the tray is read aloud by screen readers when it changes.

## 14. What Went Wrong, and How I Solved It

| Problem | What I did |
|---|---|
| Making the page remember which flowers were picked, and in what order | Reread the Week 7 notes, Week 10 Step 6, and the Week 10 lesson on Show/Hide and classList |
| Making pixel flowers without drawing them, and designing the wrapping | Used Canva and Figma to turn images into pixel flower PNGs, and designed the UI/UX of the whole page in Figma |

## 15. Limitations and Next Steps

- The bouquet is not saved, so refreshing the page starts over. `localStorage` could save it.
- The bouquet always has exactly five stems.

With more time, I would:

- spend more time on the drawings and the UI/UX design
- add more flowers
- let players move and adjust each flower's position inside the bouquet
- add each flower's meaning from my midterm, so the bouquet comes with a card explaining what it says

## 16. Credits

- **Design:** UI/UX designed in Figma by me.
- **Flower images:** made by me, by converting flower images into pixel art with Canva and Figma.
- **Fonts:** Pixelify Sans and IBM Plex Mono, from Google Fonts.
- **Code:** written with help from Claude, an AI assistant. I designed the project and studied the code so I can explain how it works.
- **Shop link:** my Instagram, [@rinakngo](https://www.instagram.com/rinakngo/).
