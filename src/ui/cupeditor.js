// Decorate a cup: pick its color, and add, drag, resize and turn its stickers. The player's scoring
// board gets its background here too. Opened from the
// home screen (tap a player's cup) or from the Menu during a game. Brought over from Liar's Dice.
//
// The app owns the cups. This only draws the sheet and says what the player changed.

import { CUPS, cupHTML, paintCup } from './cups.js';
import { toDrawing } from './cupshape.js';
import { FELTS, PICTURES, THUMB, boardKind, boardCSS, boardPhoto, dressBoard } from './boards.js';
import { minePictures, newKey, removeMine, sameMine, saveMine } from './mine.js';
import { fetchPicture, morePictures, thumb } from './webpictures.js';
import {
  MAX_STICKERS, SIZE, TURN, cleanSticker, stickerAt, stickerRing, placeSticker,
  firstEmoji, emojiPicture, filePicture, picturePicture,
} from './stickers.js';

const ROW = 12; // the most Space or Nature pictures to show at once

// A broad, local selection of Unicode characters (rendered by the device's own emoji font).
// shortcut: this is a curated palette, not the full OS catalog; paste other emoji or images.
const EMOJI_GROUPS = [
  ['Smileys', '😀 grinning face|😃 happy face|😄 smiling face|😁 beaming grin|😆 laughing|😅 sweat smile|😂 tears of joy|🤣 rolling laugh|🙂 slight smile|🙃 upside down|😉 wink|😊 blush|😇 angel|🥰 loved|😍 heart eyes|🤩 star eyes|😘 kiss|😗 kissing|😋 yummy|😛 tongue|😜 winking tongue|🤪 silly crazy|😝 squint tongue|🤑 money face|🤗 hug|🤭 giggle|🫢 gasp|🤫 shush|🤔 thinking|🫡 salute|🤐 zipper mouth|🤨 raised eyebrow|😐 neutral|😑 expressionless|😶 no mouth|😏 smirk|😒 unamused|🙄 eye roll|😬 grimace|😮 surprised|😱 scream|😳 flushed|🥺 pleading|🥹 holding back tears|😢 crying|😭 sobbing|😤 frustrated|😠 angry|😡 rage|🤯 mind blown|😴 sleepy|🥱 yawning|🤓 nerd|😎 sunglasses cool|🥸 disguise|🤠 cowboy|🥳 party|😵 dizzy|🤢 sick|🤮 vomiting|🤧 sneeze|🤒 fever|😷 mask|😈 devil|👿 angry devil|💀 skull|☠️ crossbones|👻 ghost|👽 alien|🤖 robot|💩 poop|🤡 clown|🎃 jack o lantern pumpkin|😺 smiling cat|😻 heart eyes cat|😹 laughing cat'],
  ['People', '👋 wave|🤚 raised hand|🖐️ fingers|✋ stop hand|🖖 vulcan salute|👌 okay|🤌 pinched fingers|✌️ peace victory|🤞 crossed fingers|🫰 finger heart|🤟 love you|🤘 rock on|🤙 call me|👈 point left|👉 point right|👆 point up|👇 point down|👍 thumbs up|👍🏻 light thumbs up|👍🏽 medium thumbs up|👍🏿 dark thumbs up|👎 thumbs down|✊ fist|👊 punch|👏 clap|🙌 celebration hands|👐 open hands|🤲 cupped hands|🤝 handshake|🙏 thank you pray|💪 strong biceps|🦾 robot arm|👀 eyes|👁️ eye|👄 lips|👅 tongue|🧠 brain|🦷 tooth|👶 baby|🧒 child|👩 woman|👨 man|🧑 person|👵 grandma|👴 grandpa|👩‍🎓 graduate|👨‍🍳 chef|👩‍🚀 astronaut|👩‍⚖️ judge|👩‍🔬 scientist|👩‍🎨 artist|👩‍💻 computer programmer|🧙 wizard witch|🧚 fairy|🧜 mermaid|🧛 vampire|🧝 elf|🦸 superhero|🥷 ninja|👰 bride|🤵 tuxedo|💃 dancer|🕺 disco dancer|🧘 meditation yoga|🏃 runner|👩‍👩‍👧 family|👨‍👩‍👧‍👧 family daughters|👯 dancing friends'],
  ['Animals & nature', '🐶 dog puppy|🐕 dog|🦮 guide dog|🐩 poodle|🐱 cat kitten|🐈 cat|🐈‍⬛ black cat|🐭 mouse|🐹 hamster|🐰 rabbit bunny|🦊 fox|🐻 bear|🐻‍❄️ polar bear|🐼 panda|🐨 koala|🐯 tiger|🦁 lion|🐮 cow|🐷 pig|🐸 frog|🐵 monkey|🦍 gorilla|🦧 orangutan|🐔 chicken|🐣 chick|🐧 penguin|🐦 bird|🦜 parrot|🐤 baby bird|🦆 duck|🦅 eagle|🦉 owl|🦇 bat|🦋 butterfly|🐝 bee|🐞 ladybug|🪲 beetle|🐌 snail|🐜 ant|🕷️ spider|🦂 scorpion|🦄 unicorn|🐴 horse|🦓 zebra|🦒 giraffe|🐘 elephant|🦏 rhino|🦛 hippo|🐪 camel|🦙 llama|🦘 kangaroo|🦥 sloth|🦦 otter|🦔 hedgehog|🦝 raccoon|🦨 skunk|🦫 beaver|🐿️ squirrel|🐺 wolf|🐢 turtle|🐍 snake|🦎 lizard|🦖 dinosaur t rex|🦕 dinosaur|🐊 crocodile|🐙 octopus|🦑 squid|🐠 tropical fish|🐟 fish|🐡 pufferfish|🐬 dolphin|🐳 whale|🦈 shark|🦭 seal|🦀 crab|🦞 lobster|🦐 shrimp|🪼 jellyfish|🐚 shell|🪸 coral|🐾 paws|🌵 cactus|🎄 christmas tree|🌲 evergreen forest|🌳 tree|🌴 palm|🌱 seedling|🌿 herb|🍀 four leaf clover|🍁 maple|🍂 autumn leaves|🍃 leaf|🪴 plant|🍄 mushroom|💐 bouquet|🌷 tulip|🌹 rose|🌺 hibiscus|🌸 cherry blossom|🌼 flower|🌻 sunflower|🪷 lotus|🌞 sun face|☀️ sunshine|🌙 crescent moon|🌕 full moon|⭐ star|🌟 glowing star|✨ sparkles|⚡ lightning|☁️ cloud|🌧️ rain|⛈️ thunderstorm|🌈 rainbow|❄️ snowflake|☃️ snowman|🔥 fire|💧 water drop|🌊 wave'],
  ['Food & drink', '🍏 green apple|🍎 red apple|🍐 pear|🍊 orange|🍋 lemon|🍌 banana|🍉 watermelon|🍇 grapes|🍓 strawberry|🫐 blueberries|🍈 melon|🍒 cherries|🍑 peach|🥭 mango|🍍 pineapple|🥥 coconut|🥝 kiwi|🍅 tomato|🥑 avocado|🥦 broccoli|🥕 carrot|🌽 corn|🌶️ pepper|🥒 cucumber|🍆 eggplant|🫒 olive|🥔 potato|🍞 bread|🥐 croissant|🥯 bagel|🥨 pretzel|🧀 cheese|🥚 egg|🍳 fried egg|🥞 pancakes|🧇 waffle|🍔 burger|🍟 fries|🍕 pizza|🌭 hot dog|🥪 sandwich|🌮 taco|🌯 burrito|🥗 salad|🥘 paella|🍝 spaghetti|🍜 ramen|🍣 sushi|🍱 bento|🥟 dumpling|🍙 rice ball|🍿 popcorn|🍦 ice cream|🍨 sundae|🍩 donut|🍪 cookie|🎂 birthday cake|🍰 cake|🧁 cupcake|🍫 chocolate|🍬 candy|🍭 lollipop|🍯 honey|☕ coffee|🍵 tea|🧋 bubble tea|🥤 soda|🧃 juice|🧊 ice|🥛 milk|🍹 tropical drink'],
  ['Activities', '🎲 dice rattle game|🎮 video game controller|🕹️ joystick|🧩 puzzle|♟️ chess|🃏 joker card|🎯 target darts|🎳 bowling|🎱 pool|🏆 trophy|🥇 gold medal|🥈 silver medal|🥉 bronze medal|🏅 medal|⚽ soccer football|🏀 basketball|🏈 american football|⚾ baseball|🥎 softball|🎾 tennis|🏐 volleyball|🏉 rugby|🥏 frisbee|🏓 ping pong|🏸 badminton|🏒 hockey|⛳ golf|🏹 archery|🎣 fishing|🥊 boxing|🛹 skateboard|🛼 roller skate|⛸️ ice skate|🎿 skis|🏂 snowboard|🏄 surfing|🚴 cycling bike|🏊 swimming|🤸 gymnastics|🏋️ weights|🧗 climbing|🪂 parachute|🎨 art palette|🎭 theater masks|🎪 circus|🎟️ ticket|🎬 movie clapper|🎤 microphone|🎧 headphones|🎼 music score|🎵 music note|🎶 music notes|🎹 piano|🥁 drum|🎷 saxophone|🎺 trumpet|🎸 guitar|🎻 violin|🪩 disco ball|🎉 party popper|🎊 confetti|🎈 balloon|🎁 gift|🎆 fireworks|🎇 sparkler|🎀 ribbon'],
  ['Travel & places', '🚗 car|🚙 suv|🚕 taxi|🚌 bus|🚎 trolley|🚓 police car|🚑 ambulance|🚒 fire engine|🚐 van|🚚 truck|🚜 tractor|🏎️ race car|🏍️ motorcycle|🛵 scooter|🚲 bicycle|🛴 scooter|🚂 train|🚄 high speed train|🚇 subway|🚊 tram|🚆 rail|✈️ plane|🛩️ small airplane|🚀 rocket|🛸 flying saucer|🚁 helicopter|⛵ sailboat|🚤 speedboat|🛥️ boat|🚢 ship|⚓ anchor|🛟 life ring|🏕️ camping|⛺ tent|🏔️ snowy mountain|⛰️ mountain|🌋 volcano|🏞️ national park|🏖️ beach|🏝️ island|🏜️ desert|🌅 sunrise|🌄 mountain sunrise|🌇 sunset city|🌃 night skyline|🌉 bridge|🌌 milky way|🏠 house|🏡 garden house|🏰 castle|🗼 tower|🗽 statue of liberty|⛩️ shrine|🏟️ stadium|🎡 ferris wheel|🎢 roller coaster|🗺️ map|🧭 compass|🌍 earth europe africa|🌎 earth americas|🌏 earth asia|🪐 planet'],
  ['Objects', '⌚ watch|📱 phone|💻 laptop|⌨️ keyboard|🖥️ computer|🖱️ mouse|📷 camera|📸 photo flash|🎥 movie camera|📺 television|📻 radio|💡 light bulb|🔦 flashlight|🕯️ candle|🔋 battery|🔌 plug|🧲 magnet|🔭 telescope|🔬 microscope|🧬 dna|🔑 key|🗝️ old key|🔒 lock|🔓 unlocked|🧰 toolbox|🔧 wrench|🔨 hammer|⚙️ gear|🪛 screwdriver|🪚 saw|🛠️ tools|💎 diamond|👑 crown|💍 ring|👓 glasses|🕶️ sunglasses|🎩 top hat|🧢 cap|👒 hat|🧣 scarf|🧤 gloves|👕 shirt|👗 dress|👟 sneaker|🥾 hiking boot|🎒 backpack|👜 handbag|🧳 suitcase|🌂 umbrella|☂️ umbrella|🪭 fan|🧸 teddy bear|🪁 kite|🪀 yo yo|🪄 magic wand|🔮 crystal ball|📚 books|📖 book|✏️ pencil|🖊️ pen|📝 memo|💌 love letter|📬 mailbox|✉️ envelope|📦 package|🗓️ calendar|⏰ alarm clock|⏳ hourglass|🧵 thread|🪡 needle|🧶 yarn|🧷 safety pin|🪞 mirror|🧼 soap|🫧 bubbles|🪥 toothbrush|🛁 bath|🛋️ couch|🛏️ bed|🪑 chair|🚪 door|🔔 bell|🛎️ service bell|🎎 dolls|🧿 evil eye|🪬 hamsa'],
  ['Symbols & flags', '❤️ red heart love|🧡 orange heart|💛 yellow heart|💚 green heart|💙 blue heart|💜 purple heart|🖤 black heart|🤍 white heart|🤎 brown heart|🩷 pink heart|🩵 light blue heart|🩶 grey heart|💔 broken heart|💕 two hearts|💖 sparkling heart|💗 growing heart|💓 beating heart|💞 revolving hearts|💝 heart ribbon|💘 cupid heart|💯 hundred|💥 boom|💫 dizzy stars|💤 sleep|💢 anger|✅ check mark|❌ cross mark|❗ exclamation|❓ question|➕ plus|➖ minus|♾️ infinity|☮️ peace|☯️ yin yang|☸️ wheel dharma|🕉️ om|✝️ cross|☪️ crescent star|✡️ star david|♻️ recycle|⚜️ fleur de lis|🎵 music|♠️ spade|♥️ heart suit|♣️ club|♦️ diamond suit|🔴 red circle|🔵 blue circle|🟢 green circle|🟡 yellow circle|🟣 purple circle|🟠 orange circle|🔶 orange diamond|🔷 blue diamond|🏳️ white flag|🏴 black flag|🏁 finish flag|🚩 red flag|🏳️‍🌈 rainbow pride flag|🏳️‍⚧️ transgender pride flag|🏴‍☠️ pirate flag|🇺🇸 united states usa|🇨🇦 canada|🇲🇽 mexico|🇬🇧 united kingdom uk|🇮🇪 ireland|🇫🇷 france|🇩🇪 germany|🇮🇹 italy|🇪🇸 spain|🇵🇹 portugal|🇳🇱 netherlands|🇯🇵 japan|🇰🇷 korea|🇨🇳 china|🇮🇳 india|🇦🇺 australia|🇳🇿 new zealand|🇧🇷 brazil|🇿🇦 south africa']
].map(([name, list]) => ({ name, entries: list.split('|').map(item => {
  const i = item.indexOf(' ');
  return { emoji: item.slice(0, i), name: item.slice(i + 1) };
}) }));

// Search across the palette; opening the picker never focuses a text input.
export function emojiChoices(group, query = '') {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return EMOJI_GROUPS[group]?.entries ?? [];
  return EMOJI_GROUPS.flatMap(g => g.entries.filter(e =>
    terms.every(term => (e.name + ' ' + e.emoji + ' ' + g.name.toLowerCase()).includes(term))));
}

// One native modal for avatars and cup stickers. The selection callback decides what to save.
export class EmojiPicker {
  constructor() {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="emoji-picker" aria-label="Choose an emoji">
        <div class="sheet-heading"><h2>Choose an emoji</h2><button type="button" class="sheet-close emoji-close" aria-label="Close emoji picker" autofocus>✕</button></div>
        <input type="search" class="emoji-search" aria-label="Search emojis" placeholder="Search emojis" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">
        <div class="emoji-groups" role="group" aria-label="Emoji categories">${EMOJI_GROUPS.map((g,i) => `<button type="button" data-emoji-group="${i}" aria-pressed="${i === 0}">${g.name}</button>`).join('')}</div>
        <div class="emoji-grid" aria-label="Emoji choices"></div>
        <p class="emoji-empty" role="status" hidden>No matching emojis. Try another word.</p>
      </dialog>`);
    this.dialog = document.querySelector('.emoji-picker');
    this.mount();
    for (const event of ['resize', 'scroll']) window.visualViewport?.addEventListener(event, () => this.fit());
  }

  fit() {
    const dialog = this.dialog;
    const viewport = window.visualViewport;
    if (!dialog?.open || !viewport) return;
    dialog.style.setProperty('--picker-height', `${Math.floor(viewport.height)}px`);
    dialog.style.setProperty('--picker-center', `${viewport.offsetTop + viewport.height / 2}px`);
  }

  close() {
    if (!this.dialog.open) return;
    this.dialog.querySelector('input')?.blur();
    this.dialog.close();
    this.opener?.focus({ preventScroll: true });
    this.choose = null;
  }

  open(opener, choose, current = null) {
    if (this.dialog.open) return;
    this.opener = opener;
    this.choose = choose;
    this.current = current;
    this.group = Math.max(0, EMOJI_GROUPS.findIndex(g => g.entries.some(e => e.emoji === current)));
    this.dialog.querySelector('.emoji-search').value = '';
    this.draw();
    this.dialog.showModal();
    this.dialog.querySelectorAll('[data-emoji-group]')[this.group]?.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
    this.fit();
    this.dialog.querySelector('.emoji-close').focus({ preventScroll: true });
  }

  mount() {
    const dialog = this.dialog;
    const search = dialog.querySelector('.emoji-search');
    const grid = dialog.querySelector('.emoji-grid');
    const empty = dialog.querySelector('.emoji-empty');
    const groups = [...dialog.querySelectorAll('[data-emoji-group]')];
    let choices = [];
    this.draw = () => {
      choices = emojiChoices(this.group, search.value);
      groups.forEach((btn, i) => btn.setAttribute('aria-pressed', String(!search.value.trim() && i === this.group)));
      grid.innerHTML = choices.map((e, i) =>
        `<button type="button" data-emoji-index="${i}" aria-label="${e.name}" title="${e.name}"${this.current ? ` aria-pressed="${e.emoji === this.current}"` : ''}>${e.emoji}</button>`).join('');
      empty.hidden = !!choices.length;
      grid.scrollTop = 0;
      groups[this.group]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    };
    dialog.querySelector('.emoji-close').addEventListener('click', () => this.close());
    dialog.addEventListener('cancel', e => { e.preventDefault(); this.close(); });
    dialog.addEventListener('click', e => {
      const category = e.target.closest('[data-emoji-group]');
      const choice = e.target.closest('[data-emoji-index]');
      if (category) {
        this.group = Number(category.dataset.emojiGroup);
        search.value = '';
        this.draw();
      } else if (choice) {
        const emoji = choices[Number(choice.dataset.emojiIndex)]?.emoji;
        if (!emoji || !this.choose) return;
        const choose = this.choose;
        this.close();
        choose(emoji);
      } else if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) this.close();
      }
    });
    search.addEventListener('input', this.draw);
    search.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); search.blur(); } });
  }
}

// No web page may open the sticker drawer itself, only the keyboard it lives in, so say where to tap next.
const stickerHelp = () => (matchMedia('(pointer: coarse)').matches
  ? 'On the keyboard, tap 😀 and then your stickers.'
  : /Mac/.test(navigator.platform)
    ? 'Press Control-Command-Space, then pick a sticker.'
    : 'Paste a sticker, or drop a picture on the cup.');

export class CupEditor {
  /**
   * layer: where the sheet is drawn. cup(): the cup being decorated, or null when closed.
   * who(): the name of the player whose cup it is, which Mine is kept under.
   * change(cup): keep this cup; false if the device has no room. redraw(): draw the sheet again.
   * tap(): the tap sound.
   */
  constructor({ layer, cup, who, change, redraw, tap, picker }) {
    Object.assign(this, { layer, cup, who, change, redraw, tap, picker });
    this.reset();
    this.adding = false;
    // Photos come from the device's own picker. It lives outside the sheet so a redraw can't lose the answer.
    this.photo = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true });
    this.boardFile = this.photo.cloneNode();
    document.body.append(this.photo, this.boardFile);
    this.photo.addEventListener('change', () => { if (this.photo.files[0]) this.add(filePicture(this.photo.files[0])); });
    this.boardFile.addEventListener('change', () => { if (this.boardFile.files[0]) this.addBoardPhoto(this.boardFile.files[0]); });
    this.listenForDrags();
    this.listenForPastes(document);
  }

  // The sheet was opened, or switched to another player.
  reset() {
    this.picked = null; this.note = ''; this.boardNote = ''; this.moving = null; this.visit = {};
    this.row = null; this.shown = { space: { own: true, web: [] }, nature: { own: true, web: [] } };
  }

  // tabs: the row of players to switch between, or ''.
  html(name, tabs) {
    const cup = this.cup();
    const s = cup.list[this.picked];
    const full = cup.list.length >= MAX_STICKERS;
    return `
    <div class="scrim" data-action="closeoverlay"></div>
    <div class="sheet cup-sheet" role="dialog" aria-label="Decorate ${name}'s cup and board">
      <div class="grabber"></div>
      <div class="sheet-heading"><h2>${name}'s cup &amp; board</h2><button class="sheet-close" data-action="closeoverlay" aria-label="Close">✕</button></div>
      <div class="sheet-body cup-body">
        <div>
          ${tabs}
          <div class="cup-stage${cup.list.length ? ' has' : ''}">${cupHTML(cup, 600)}</div>
          <p class="cup-note" role="status">${this.note || (full ? `That's all ${MAX_STICKERS}. Remove one to add another.` : cup.list.length ? 'Drag a sticker to move it.' : '')}</p>
        </div>
        <div>
          ${cup.list.length ? `<div class="sticker-tools" role="group" aria-label="Change the picked sticker">
            <button data-action="stickersmaller" ${s && s.size > SIZE.min ? '' : 'disabled'}>Smaller</button>
            <button data-action="stickerbigger" ${s && s.size < SIZE.max ? '' : 'disabled'}>Bigger</button>
            <button data-action="stickerturn" ${s ? '' : 'disabled'}>Turn</button>
            <button class="remove" data-action="stickerremove" ${s ? '' : 'disabled'}>Remove</button>
          </div>` : ''}
          ${full ? '' : `<div class="sticker-add">
            <button class="emoji-btn" data-action="emoji" aria-haspopup="dialog">😀 Emoji</button>
            <button class="photo-btn" data-action="stickerphoto">🖼️ Photo</button>
            <span class="sticker-slot"></span>
          </div>`}
          <div class="swatches" role="radiogroup" aria-label="Cup color">${Object.entries(CUPS).map(([c, { name: label }]) => `
            <button role="radio" aria-checked="${cup.color === c}" aria-label="${label}" data-action="cupcolor" data-v="${c}">${cupSwatch(c)}</button>`).join('')}
          </div>
          ${full ? '' : '<p class="cup-help">You can also paste an emoji or sticker, or drop a picture.</p>'}
          ${boardChoices(cup, this)}
        </div>
      </div>
      <div class="sheet-footer"><button class="cta" data-action="closeoverlay">Done</button></div>

    </div>`;
  }

  // Once the sheet is on the page: paint the stickers, make them draggable, and add the Stickers button.
  mount() {
    const cup = this.cup();
    const stage = this.layer.querySelector('.cup-stage');
    paintCup(stage, cup.list);
    dressBoard(stage, cup.board ?? cup.felt); // so you can see it before you play
    stage.querySelector('svg').insertAdjacentHTML('beforeend', cup.list.map((s, i) => `
      <g data-sticker="${i}" tabindex="0" role="button" aria-pressed="${this.picked === i}" aria-label="Sticker ${i + 1}. Drag, or use the arrow keys to move it."><path class="hit" d="${ringPath(s)}"/></g>`).join(''));
    this.mountStickerBox();
    if (this.mineOf !== this.who()) this.loadMine();
  }

  // ---------- changes ----------
  color(color) { this.note = ''; this.keep({ ...this.cup(), color }); }

  // row: which pictures to leave open, if not the ones this board is from.
  board(board, from = null, row = null) {
    this.wanted = null; this.note = ''; this.boardNote = ''; this.row = row;
    this.keep({ ...this.cup(), board: boardKind(board) ? board : null, from });
  }

  // A picture that comes with the game, tapped by the player.
  choose(board) { this.board(board); if (boardKind(board)) this.addToMine(board); }

  felt(felt) { this.note = ''; this.keep({ ...this.cup(), felt: felt || null }); }

  // Space or Nature: start with its first picture. Tapped again, fill the row from the internet, then
  // swap in a whole new row each time.
  async boardSource(kind) {
    const cup = this.cup();
    if (openRow(cup, this.row) !== kind) {
      if ((cup.from?.kind ?? boardKind(cup.board)) !== kind) this.board(Object.keys(PICTURES[kind])[0]);
      else { this.row = kind; this.boardNote = ''; this.redraw(); }
      return;
    }
    if (this.loading) return;
    this.loading = true;
    this.sayBoard('Getting more pictures…');
    const { visit } = this;
    const { own, web } = this.shown[kind];
    const room = ROW - web.length - (own ? Object.keys(PICTURES[kind]).length : 0);
    let note = '';
    let next = null;
    try {
      const more = await morePictures(kind, room > 0 ? room : ROW);
      next = room > 0 ? { own, web: [...web, ...more] } : { own: false, web: more };
    } catch { note = "Couldn't get more pictures. Check your internet connection."; }
    this.loading = false;
    if (!this.cup() || this.visit !== visit) return; // closed, or switched to another player
    if (next) this.shown[kind] = next;
    this.boardNote = note;
    this.redraw();
  }

  // Saved on the device like a photo, so it's there without internet.
  async webPicture(id) {
    const p = [...this.shown.space.web, ...this.shown.nature.web].find((o) => o.id === id);
    const { visit } = this;
    this.wanted = id;
    this.sayBoard('Getting that picture…');
    const src = await fetchPicture(p).then((file) => boardPhoto(file)).catch(() => null);
    if (!this.cup() || this.visit !== visit || this.wanted !== id) return; // closed, another player, or another picture
    if (!src) { this.sayBoard("That picture didn't load. Check your internet connection."); return; }
    const from = { kind: p.kind, id, by: p.by };
    this.board(src, from, this.row ?? p.kind);
    this.addToMine(src, from);
  }

  sayBoard(text) {
    this.boardNote = text;
    const el = this.layer.querySelector('.board-note');
    if (el) el.textContent = text;
  }

  // ---------- Mine ----------
  // Open the saved pictures. Tapped again, or with none saved yet, pick a photo.
  openMine() {
    if (!this.mine.length || openRow(this.cup(), this.row) === 'mine') { this.pickBoardPhoto(); return; }
    this.row = 'mine'; this.boardNote = '';
    this.redraw();
  }

  loadMine() {
    const who = this.who();
    const { board, from } = this.cup();
    this.mineOf = who; this.mine = [];
    this.mineReady = minePictures(who).catch(() => []).then((list) => { if (this.mineOf === who) { this.mine = list; this.redrawMine(); } });
    if (boardKind(board) === 'mine') this.addToMine(board, from); // chosen before Mine kept pictures
  }

  async addToMine(src, from = null) {
    const who = this.mineOf;
    await this.mineReady;
    if (this.mineOf !== who || this.mine.some((p) => sameMine(p, src, from))) return;
    const p = { key: newKey(), who, src, from, thumb: null };
    this.mine = [p, ...this.mine];
    try {
      if (boardKind(src) === 'mine') p.thumb = await boardPhoto(await (await fetch(src)).blob(), THUMB);
      await saveMine(p);
    } catch { if (this.cup()) this.sayBoard("That picture is on your table, but it couldn't be kept in Mine."); }
    if (this.mineOf === who) this.redrawMine();
  }

  minePicture(key) {
    const p = this.mine.find((o) => o.key === key);
    if (p) this.board(p.src, p.from, 'mine');
  }

  async dropMine() {
    const { board, from } = this.cup();
    const p = this.mine.find((o) => sameMine(o, board, from));
    if (!p) return;
    this.mine = this.mine.filter((o) => o !== p);
    this.board(null, null, 'mine');
    await removeMine(p.key).catch(() => this.cup() && this.sayBoard("That picture couldn't be removed."));
  }

  // Only the board choices, so the sheet doesn't jump as it opens.
  redrawMine() {
    const el = this.layer.querySelector('.board-choices');
    if (el && this.cup() && openRow(this.cup(), this.row) === 'mine') el.outerHTML = boardChoices(this.cup(), this);
  }

  pickBoardPhoto() { this.boardFile.value = ''; this.boardFile.click(); }

  async addBoardPhoto(file) {
    const { visit } = this;
    const src = await boardPhoto(file).catch(() => null);
    if (!this.cup() || this.visit !== visit) return; // closed, or switched to another player
    if (!src) { this.say("That picture couldn't be used. Try another one."); return; }
    this.board(src, null, 'mine');
    this.addToMine(src);
  }

  keep(cup) {
    const ok = this.change(cup);
    if (!ok) this.note = "There's no room to save that on this device.";
    this.redraw();
    return ok;
  }

  edit(change) {
    const cup = this.cup();
    const s = cup.list[this.picked];
    if (!s) return;
    this.note = '';
    this.keep({ ...cup, list: cup.list.map((o) => (o === s ? cleanSticker({ ...o, ...change(o) }) : o)) });
  }

  smaller() { this.edit((s) => ({ size: s.size - SIZE.step })); }
  bigger() { this.edit((s) => ({ size: s.size + SIZE.step })); }
  turn() { this.edit((s) => ({ turn: s.turn + TURN })); }

  remove() {
    const cup = this.cup(); const i = this.picked;
    if (!cup.list[i]) return;
    this.picked = null; this.note = '';
    this.keep({ ...cup, list: cup.list.filter((_, k) => k !== i) });
  }

  pickPhoto() { this.photo.value = ''; this.photo.click(); }

  // making: a picture on its way (see stickers.js).
  async add(making) {
    const before = this.cup();
    if (this.adding || !before) return;
    this.adding = true;
    let src = null;
    try { src = await making; } catch { /* the note below says sorry */ }
    this.adding = false;
    const cup = this.cup();
    // Closed, or switched to another player, while the picture loaded.
    if (!cup || cup.list !== before.list) return;
    const n = cup.list.length;
    // Each new one lands a little off the last, so it never hides it.
    const s = n < MAX_STICKERS ? cleanSticker({ src, x: [0, -0.4, 0.4, -0.35, 0.35][n], y: [0.52, 0.4, 0.4, 0.72, 0.72][n], size: n ? SIZE.start - 20 : SIZE.start }) : null;
    if (!s) { this.note = "That picture couldn't be used. Try another one."; this.redraw(); return; }
    const picked = this.picked;
    this.picked = n; this.note = '';
    if (this.change({ ...cup, list: [...cup.list, s] })) this.tap();
    else { this.picked = picked; this.note = "There's no room to save that on this device."; }
    this.redraw();
    this.layer.querySelector('.cup-stage')?.scrollIntoView({ block: 'nearest' });
  }

  // Only the words change, preserving the active control.
  say(text) {
    this.note = text;
    const el = this.layer.querySelector('.cup-note');
    if (el) el.textContent = text;
  }

  openEmojiPicker(opener) {
    if (this.adding || !this.cup() || this.cup().list.length >= MAX_STICKERS) return;
    this.tap();
    this.picker.open(opener, emoji => this.add(Promise.resolve().then(() => emojiPicture(emoji))));
  }

  // Stickers looks like a button but is a typing box, because the device's own sticker picker is
  // part of its keyboard. It lives in its own little frame, like the name boxes, so shaking an
  // iPhone to roll never brings up "Undo Typing". A sticker arrives as a picture, an emoji as text.
  // Safari doesn't always send an input event for a sticker, so watch the box itself.
  mountStickerBox() {
    const slot = this.layer.querySelector('.sticker-slot');
    if (!slot) return;
    const frame = document.createElement('iframe');
    frame.className = 'sticker-frame';
    frame.title = 'Stickers';
    const font = getComputedStyle(document.body).fontFamily.replace(/"/g, "'");
    frame.srcdoc = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>
      html,body{margin:0;background:transparent;overflow:hidden}
      div{box-sizing:border-box;height:54px;display:grid;place-items:center;overflow:hidden;white-space:nowrap;cursor:pointer;caret-color:transparent;
        font-family:${font};font-size:16px;font-weight:800;color:#26223f;background:#fff;border-radius:14px;border:1.5px solid #ebe3d0}
      div:empty::before{content:'✨ Stickers';pointer-events:none}
      div:focus{outline:none;border:3px solid #26223f}
      img{max-height:40px}
    </style></head><body><div contenteditable="true" role="textbox" aria-label="Stickers. Add one from the keyboard" autocorrect="off" spellcheck="false"></div></body></html>`;
    frame.addEventListener('load', () => {
      const doc = frame.contentDocument;
      const box = doc?.querySelector('div');
      if (!box) return;
      let composing = false;
      const take = () => {
        if (composing || !box.childNodes.length) return;
        const img = box.querySelector('img');
        const src = img?.getAttribute('src') ?? '';
        if (img && !src) return; // still arriving
        const typed = box.textContent.trim();
        const emoji = firstEmoji(typed);
        // Only pictures already on this device, never one from the web.
        const making = /^(blob:|data:image\/)/.test(src) ? picturePicture(src) : emoji ? Promise.resolve(emojiPicture(emoji)) : null;
        box.textContent = '';
        if (making) { box.blur(); this.add(making); } else if (src || typed) this.say(stickerHelp());
      };
      new frame.contentWindow.MutationObserver(take).observe(box, { childList: true, characterData: true, subtree: true, attributeFilter: ['src'] });
      box.addEventListener('compositionstart', () => { composing = true; });
      box.addEventListener('compositionend', () => { composing = false; take(); });
      box.addEventListener('focus', () => { this.tap(); this.say(stickerHelp()); });
      this.listenForPastes(doc);
    });
    slot.replaceWith(frame);
  }

  // Pasting or dropping a picture or an emoji. Nothing is ever fetched from the web.
  listenForPastes(doc) {
    const take = (e, data) => {
      if (!this.cup() || e.target.closest?.('.emoji-search')) return;
      e.preventDefault();
      const file = [...(data?.files ?? [])].find((f) => f.type.startsWith('image/'));
      const emoji = firstEmoji(data?.getData('text/plain') ?? '');
      if (this.cup().list.length >= MAX_STICKERS) return;
      if (file) this.add(filePicture(file));
      else if (emoji) this.add(Promise.resolve(emojiPicture(emoji)));
      else this.say('Only an emoji or a picture can go on a cup.');
    };
    doc.addEventListener('paste', (e) => take(e, e.clipboardData));
    doc.addEventListener('dragover', (e) => { if (this.cup()) e.preventDefault(); });
    doc.addEventListener('drop', (e) => take(e, e.dataTransfer));
  }

  // ---------- dragging ----------
  listenForDrags() {
    const point = (e) => new DOMPoint(e.clientX, e.clientY)
      .matrixTransform(this.layer.querySelector('.cup-stage svg').getScreenCTM().inverse());
    const sticker = (e) => e.target.closest?.('.cup-stage [data-sticker]');
    const moved = () => {
      const { i, s } = this.moving;
      return { ...this.cup(), list: this.cup().list.map((o, k) => (k === i ? s : o)) };
    };

    this.layer.addEventListener('pointerdown', (e) => {
      const el = sticker(e);
      if (!el || this.moving || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      const i = Number(el.dataset.sticker);
      // Mark it without redrawing: replacing what's under your finger would end the drag.
      this.picked = i; this.note = '';
      this.layer.querySelectorAll('.cup-stage [data-sticker]').forEach((g, k) => g.setAttribute('aria-pressed', k === i));
      const at = point(e); const s = this.cup().list[i];
      const on = placeSticker(s); const mid = toDrawing(on.d, on.a);
      this.moving = { id: e.pointerId, i, s, dx: mid.x - at.x, dy: mid.y - at.y };
      this.tap();
    });
    document.addEventListener('pointermove', (e) => {
      const m = this.moving;
      if (m?.id !== e.pointerId || !this.cup()) return;
      const at = point(e);
      m.s = { ...m.s, ...stickerAt(at.x + m.dx, at.y + m.dy) };
      // At most one repaint a frame, however fast the moves come in.
      m.frame ??= requestAnimationFrame(() => {
        m.frame = null;
        if (this.moving !== m || !this.cup()) return;
        this.layer.querySelector(`.cup-stage [data-sticker="${m.i}"] .hit`)?.setAttribute('d', ringPath(m.s));
        paintCup(this.layer.querySelector('.cup-stage'), moved().list, 280);
      });
    });
    for (const type of ['pointerup', 'pointercancel']) {
      document.addEventListener(type, (e) => {
        if (this.moving?.id !== e.pointerId) return;
        const cup = type === 'pointerup' && this.cup() ? moved() : null;
        this.moving = null;
        if (cup) this.keep(cup); else this.redraw();
      });
    }

    // Without dragging: Tab to a sticker, move it with the arrow keys, Delete takes it off.
    this.layer.addEventListener('keydown', (e) => {
      const el = sticker(e);
      if (!el) return;
      const step = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] }[e.key];
      const drop = e.key === 'Delete' || e.key === 'Backspace';
      if (!step && !drop && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      this.picked = Number(el.dataset.sticker);
      if (step) this.edit((s) => ({ x: s.x + step[0], y: s.y + step[1] }));
      else if (drop) this.remove();
      else this.redraw();
    });
  }
}

// What's on the dice table, with the pictures of whichever source is picked, then the color behind it all.
const openRow = ({ board }, row) => row ?? boardKind(board);
function boardChoices({ board, felt, from }, { row, boardNote, shown, mine = [] }) {
  const kind = openRow({ board }, row);
  const name = { space: 'Space', nature: 'Nature' }[kind];
  const choice = (action, now, v, name, css) => `<button role="radio" aria-checked="${(now ?? '') === v}" aria-label="${name}" title="${name}" data-action="${action}" data-v="${v}" style='background: ${css}'></button>`;
  const source = (k, label, action) => `<button aria-pressed="${(kind ?? '') === k}" data-action="${action}" data-v="${k}">${label}</button>`;
  const photo = (src) => `#211b43 url("${src}") center / cover`;
  const { own = true, web = [] } = shown?.[kind] ?? {};
  const full = web.length + (own ? Object.keys(PICTURES[kind] ?? {}).length : 0) >= ROW;
  const current = mine.find((p) => sameMine(p, board, from));
  const webChoices = () => (own ? Object.entries(PICTURES[kind]).map(([v, label]) => choice('board', board, v, label, boardCSS(v))).join('') : '')
    + web.map((p) => choice('webpicture', from?.id, p.id, p.title, photo(thumb(p)))).join('');
  const mineChoices = () => '<button class="add" data-action="boardphoto" aria-label="Add a photo">＋</button>'
    + mine.map((p, i) => choice('minepicture', current?.key, p.key, `Picture ${i + 1}`, p.thumb ? photo(p.thumb) : boardCSS(p.src))).join('');
  return `<section class="board-choices">
            <h3>Dice table</h3>
            <div class="board-sources" role="group" aria-label="Dice table">${source('', '🎲 Felt', 'board')}${source('mine', '🖼️ Mine', 'mine')}${source('space', '🚀 Space', 'boardsource')}${source('nature', '🌿 Nature', 'boardsource')}</div>
            ${kind ? `<div class="board-row pictures" role="radiogroup" aria-label="Choose a picture">${kind === 'mine' ? mineChoices() : webChoices()}</div>
            <p class="board-note" role="status">${boardNote || (kind === 'mine' ? 'Pictures you pick are kept here for next time.' : `Tap ${name} again for ${full ? `${ROW} new` : 'more'} pictures. The ones you pick are kept in Mine.`)}</p>
            ${from ? `<p class="board-note">Photo by <a href="https://unsplash.com/photos/${from.id}?utm_source=rattle&amp;utm_medium=referral" target="_blank" rel="noopener">${from.by}</a> on Unsplash</p>` : ''}
            ${kind === 'mine' && current ? '<button class="text-btn" data-action="dropmine">Remove this picture from Mine</button>' : ''}` : ''}
            <h3>Background color</h3>
            <div class="board-row" role="radiogroup" aria-label="Background color">${choice('felt', felt, '', 'Night', 'linear-gradient(var(--night-1), var(--night-3))')}${Object.entries(FELTS).map(([v, f]) => choice('felt', felt, v, f.name, boardCSS(v))).join('')}</div>
          </section>`;
}
const cupSwatch = (color) => cupHTML({ color, list: [] });
// The dashed ring around a sticker, which is also where you can grab it.
const ringPath = (s) => `M${stickerRing(s, Math.max(24, s.size / 2 + 3)).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')} Z`;
