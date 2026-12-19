/* =========================================================
   1. THE DATA: everything the game needs to remember
   ========================================================= */

const MAX_STEMS = 5

// the name on the left matches data-flower="..." in index.html
// and the picture name in img/flowers/
const flowerNames = {
  'rose': 'Rose',
  'calla-lily': 'Calla lily',
  'peony': 'Peony',
  'daffodil': 'Daffodil',
  'lily-of-the-valley': 'Lily of the valley',
  'tulip': 'Tulip',
}

let currentScreen = 'pick' // 'pick', 'wrap' or 'done'
let bouquet = []           // the flowers picked so far, for example ['rose', 'tulip']
let paper = 'lavender'     // 'lavender', 'kraft' or 'sage'

/* =========================================================
   2. RENDER: make the page match the data above
   Every click changes the data, then calls render().
   ========================================================= */

function render() {
  renderScreen()
  renderTray()
  renderBouquet()
  renderPaper()
}

// show one screen, hide the other two, and highlight the step in the header
function renderScreen() {
  const screens = ['pick', 'wrap', 'done']

  for (let i = 0; i < screens.length; i++) {
    const isCurrent = screens[i] === currentScreen
    const screenEl = document.querySelector(`#screen-${screens[i]}`)
    const stepEl = document.querySelector(`#step-${screens[i]}`)

    if (isCurrent) {
      screenEl.classList.remove('is-hidden')
      stepEl.classList.add('is-current')
      stepEl.setAttribute('aria-current', 'step')
    } else {
      screenEl.classList.add('is-hidden')
      stepEl.classList.remove('is-current')
      stepEl.removeAttribute('aria-current')
    }
  }
}

// the 5 slots, the counter, and which buttons are locked
function renderTray() {
  const stemsLeft = MAX_STEMS - bouquet.length
  const isFull = stemsLeft === 0
  let slotsHTML = ''

  for (let i = 0; i < MAX_STEMS; i++) {
    if (i < bouquet.length) {
      const flower = bouquet[i]
      const isNewest = i === bouquet.length - 1 ? 'is-new' : ''
      slotsHTML += `<li class="slot is-filled ${isNewest}"><img src="img/flowers/${flower}.png" alt="${flowerNames[flower]}"></li>`
    } else {
      slotsHTML += '<li class="slot">+</li>'
    }
  }

  document.querySelector('#slots').innerHTML = slotsHTML
  document.querySelector('#count').textContent = `${bouquet.length} / ${MAX_STEMS} stems`
  document.querySelector('#undo').disabled = bouquet.length === 0
  document.querySelector('#wrap-button').disabled = !isFull

  let hint = `Add ${stemsLeft} more stems to unlock wrapping.`

  if (isFull) {
    hint = 'Your bouquet is ready to wrap!'
  } else if (stemsLeft === 1) {
    hint = 'Add 1 more stem to unlock wrapping.'
  }

  document.querySelector('#hint').textContent = hint

  // no more adding once the bouquet is full
  for (let i = 0; i < flowerButtons.length; i++) {
    flowerButtons[i].disabled = isFull
  }
}

// put the picked flowers inside the paper (screens 2 and 3 both have a .stems box)
function renderBouquet() {
  let stemsHTML = ''

  for (let i = 0; i < bouquet.length; i++) {
    const flower = bouquet[i]
    stemsHTML += `<img class="stem stem-${i + 1}" src="img/flowers/${flower}.png" alt="${flowerNames[flower]}">`
  }

  const stemBoxes = document.querySelectorAll('.stems')

  for (let i = 0; i < stemBoxes.length; i++) {
    stemBoxes[i].innerHTML = stemsHTML
  }
}

// swap the paper pictures and highlight the chosen paper
function renderPaper() {
  const backs = document.querySelectorAll('.paper-back')
  const fronts = document.querySelectorAll('.paper-front')

  for (let i = 0; i < backs.length; i++) {
    backs[i].src = `img/scene/paper-back-${paper}.svg`
    fronts[i].src = `img/scene/paper-front-${paper}.svg`
  }

  document.querySelector('#paper-label').textContent = paper.toUpperCase()

  for (let i = 0; i < paperButtons.length; i++) {
    const isSelected = paperButtons[i].dataset.paper === paper
    paperButtons[i].classList.toggle('is-selected', isSelected)
    paperButtons[i].setAttribute('aria-pressed', isSelected)
  }
}

/* =========================================================
   3. HANDLERS: what happens on each click
   ========================================================= */

function goToScreen(name) {
  currentScreen = name
  render()

  // start at the top, and move keyboard focus to the new heading
  window.scrollTo(0, 0)
  document.querySelector(`#screen-${name} h1`).focus()
}

function handleAddFlower(event) {
  // currentTarget is the button that was clicked.
  // dataset.flower reads its data-flower="..." from the HTML.
  const flower = event.currentTarget.dataset.flower

  if (bouquet.length < MAX_STEMS) {
    bouquet.push(flower)
    render()
  }
}

function handleUndo() {
  bouquet.pop() // removes the last flower in the array
  render()
}

function handlePaper(event) {
  paper = event.currentTarget.dataset.paper
  render()
}

function handleWrap() {
  goToScreen('wrap')
}

function handleBack() {
  goToScreen('pick')
}

function handleRibbon() {
  goToScreen('done')
}

function handleAgain() {
  bouquet = []
  paper = 'lavender'
  goToScreen('pick')
}

/* =========================================================
   4. LISTENERS: connect the buttons to the handlers
   ========================================================= */

const flowerButtons = document.querySelectorAll('.flower-button')
const paperButtons = document.querySelectorAll('.paper-button')

for (let i = 0; i < flowerButtons.length; i++) {
  flowerButtons[i].addEventListener('click', handleAddFlower)
}

for (let i = 0; i < paperButtons.length; i++) {
  paperButtons[i].addEventListener('click', handlePaper)
}

document.querySelector('#undo').addEventListener('click', handleUndo)
document.querySelector('#wrap-button').addEventListener('click', handleWrap)
document.querySelector('#back-button').addEventListener('click', handleBack)
document.querySelector('#ribbon-button').addEventListener('click', handleRibbon)
document.querySelector('#again-button').addEventListener('click', handleAgain)

// draw the page once when it first loads
render()
