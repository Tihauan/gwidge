'use strict';

// Captain Moss's illustrated number locks. Each question earns access to a
// second, untimed pattern puzzle. Both stages save independently.
const relics = [
  {
    name: 'Sun compass',
    art: 'sun',
    question: 'Moss has 8 shells. Adam finds 7 more. How many shells do they have?',
    sum: '8 + 7',
    answer: 15,
    hint: 'Take 2 of the 7 to make 10. Add the 5 that are left.',
    pattern: [0, 1, 2],
  },
  {
    name: 'Maple brooch',
    art: 'leaf',
    question: 'There are 24 apples. The crew eats 9. How many are left?',
    sum: '24 − 9',
    answer: 15,
    hint: 'Take away 10 first. You took one too many, so add 1 back.',
    pattern: [2, 0, 2, 1],
  },
  {
    name: 'River pearl',
    art: 'drop',
    question: 'Three otters each bring 4 stones. How many stones altogether?',
    sum: '4 + 4 + 4',
    answer: 12,
    hint: 'Count by fours, once for each otter.',
    pattern: [1, 0, 2, 1],
  },
  {
    name: 'Brass bell',
    art: 'bell',
    question: 'A bell rings every 5 minutes. Which number comes next?',
    sum: '5, 10, 15, 20, …',
    answer: 25,
    hint: 'Start at 20 and count forward five more.',
    pattern: [0, 2, 1, 0],
  },
  {
    name: 'Snowflake pin',
    art: 'snow',
    question: 'Share 18 berries equally among 3 birds. How many does each get?',
    sum: '18 ÷ 3',
    answer: 6,
    hint: 'Give one berry to each bird at a time. Count how many rounds it takes.',
    pattern: [1, 2, 1, 2, 0],
  },
  {
    name: 'Moon crystal',
    art: 'moon',
    question: 'Adam picks up 28 blue crystals and 16 green crystals. How many in all?',
    sum: '28 + 16',
    answer: 44,
    hint: 'First add 10 to 28. Then add the remaining 6.',
    pattern: [2, 0, 1, 1, 2],
  },
  {
    name: 'Northern star',
    art: 'star',
    question: 'There are 5 nests. Each nest has 3 eggs. How many eggs are there?',
    sum: '5 × 3',
    answer: 15,
    hint: 'Count five lots of 3, or three lots of 5.',
    pattern: [2, 1, 0, 1, 2],
  },
];
const treasureCount = () => relics.filter((_, i) => tokens & (1 << i)).length;
const finishedVoyage = () =>
  regions.every((_, i) => victories(i).every(Boolean)) && treasureCount() === 7;
const lockSite = (i) => (i ? sites[3 + ((i - 1) % 3)] : start);
function frontierGoals() {
  let list = sites.map((s, i) => ({
    name: s.name,
    short: (i < 3 ? 'Light ' : 'Solve ') + s.name,
    done: found(s),
    point: s,
    hint:
      i < 3
        ? 'Light the beacon for fast travel and 10 more health.'
        : 'Find the gold safe. Solve a number puzzle to collect the ' +
          relics[1 + (region - 1) * 3 + i - 3].name +
          '.',
  }));
  let order = [list[0], list[3], list[1], list[4], list[2], list[5]];
  for (let i = 0; i < 2; i++)
    order.splice(i ? 7 : 2, 0, {
      name: guarded[i].name,
      short: 'Visit ' + guarded[i].name + '’s bell',
      point: guarded[i],
      done: wins[i],
      hint:
        'Light ' +
        (i + 1) +
        ' beacon' +
        (i ? 's' : '') +
        ' for a peaceful bell ringing. You can also choose a battle.',
    });
  return order.map((g, i) => ({ ...g, key: 'g' + i }));
}
function regionPalette(shades, k) {
  if (!region || k <= 3 || k === 14) return shades[k];
  return (
    (region === 1
      ? [
          0, 0, 0, 0, 0xffd48c, 0xcf7629, 0xeca842, 0xe39743, 0xc9793a, 0xb85c31, 0xb45327, 0xd18d56,
          0xffbf55,
        ]
      : [
          0, 0, 0, 0, 0xf1fbff, 0xd3eefe, 0x9acabf, 0x689cb6, 0x6a96bf, 0x5691b3, 0x5474a0, 0x9cbae1,
          0xf8ffff,
        ])[k] || shades[k]
  );
}
function voyage() {
  if (!played) startGame();
  let finished = finishedVoyage();
  let html =
    '<div class="letter"><b>' +
    (finished ? 'The homecoming' : 'A letter from Captain Moss') +
    '</b><p>' +
    (finished
      ? 'Seven lights shine from the lighthouse again. The little boats are finding their way home, Adam. You and your friends brought the harbour back to life.'
      : regions[region].story) +
    '</p></div>';
  if (finished)
    html += '<div class="stack">' + option('fleet', 'Watch the homecoming', 'ship', 'gold') + '</div>';
  html +=
    '<div class="stack">' +
    regions
      .map((r, i) => {
        let here = i === region,
          unlocked = !i || ferryReady();
        return tile(
          here ? 'atlas' : 'sail-' + i,
          here ? 'map' : unlocked ? 'ship' : 'lock',
          r.name,
          here
            ? 'You are here · View map'
            : unlocked
              ? 'Sail here · ' + victories(i).filter(Boolean).length + '/2 guardians at peace'
              : 'Light all three beacons on Gwidge Island',
          here,
        );
      })
      .join('') +
    '</div>';
  if (!(tokens & 1))
    html +=
      '<div class="stack">' +
      option('item-0', 'Try the captain’s number lock', 'lock', 'gold') +
      '</div>';
  html +=
    '<h3>Keepsakes · ' +
    treasureCount() +
    ' / 7</h3><div class="shelf">' +
    relics
      .map((r, j) => {
        let has = tokens & (1 << j);
        return (
          '<button class="relic ' +
          (has ? 'owned' : '') +
          '" data-do="item-' +
          j +
          '">' +
          icon(has ? r.art : 'lock') +
          '<span>' +
          r.name +
          '</span></button>'
        );
      })
      .join('') +
    '</div><p>Each keepsake gives your glider a little more lift. Find all seven and calm the six guardians to bring the fleet home.</p>';
  panel('voyage', 'Islands & treasures', html);
  for (let i of [1, 2]) {
    let b = buttonFor('sail-' + i);
    if (b) b.disabled = !ferryReady();
  }
}
function inspectRelic(i) {
  let r = relics[i],
    isle = i === 0 ? 0 : 1 + floor((i - 1) / 3);
  if (tokens & (1 << i)) {
    panel(
      'prize',
      r.name,
      cabinet() +
        '<p>Collected on ' +
        regions[isle].name +
        '. Your glider stays aloft longer.</p><div class="stack">' +
        option('voyage', 'View collection', 'book') +
        '</div>',
    );
    showModel('treasure', i);
    return;
  }
  if (!i) {
    askLock(0);
    return;
  }
  if (region !== isle) {
    panel(
      'prize',
      r.name,
      '<p>Look inside the ' +
        regions[isle].points[3 + ((i - 1) % 3)][2] +
        ' on ' +
        regions[isle].name +
        '.</p><div class="stack">' +
        (ferryReady()
          ? option('sail-' + isle, 'Sail to ' + regions[isle].name, 'ship', 'gold')
          : option('voyage', 'Back to the islands', 'ship')) +
        '</div>',
    );
    return;
  }
  if (dist(P, lockSite(i)) < 3.4) askLock(i);
  else {
    showMap();
    selectSite(3 + ((i - 1) % 3));
  }
}
let lockIndex = -1,
  sequence = [],
  answers = [];
const glyphs = ['sun', 'drop', 'leaf'],
  glyphNames = ['Sun', 'Water', 'Leaf'];
function askLock(i) {
  if (
    !relics[i] ||
    tokens & (1 << i) ||
    (i > 0 && (region !== 1 + floor((i - 1) / 3) || dist(P, lockSite(i)) >= 3.4))
  )
    return;
  lockIndex = i;
  sequence = [];
  if (opened & (1 << i)) {
    showPattern();
    return;
  }
  let r = relics[i];
  answers = [r.answer, r.answer - 2, r.answer + 1, r.answer + 5];
  for (let k = 3; k > 0; k--) {
    let j = floor(rand() * (k + 1));
    [answers[k], answers[j]] = [answers[j], answers[k]];
  }
  panel(
    'math',
    r.name,
    '<div class="puzzle"><div class="stepTag">1 of 2 · Number lock</div><h3>' +
      r.question +
      '</h3><div class="sum">' +
      r.sum +
      '</div><div class="answers">' +
      answers.map((value, k) => option('answer-' + k, String(value))).join('') +
      '</div><p id="clue" role="status">Pick a number. Take as long as you like.</p>' +
      option('hint', 'Show a hint', 'sun', 'gold') +
      '</div>',
  );
}
function solveNumber(k) {
  if (mode !== 'math') return;
  let r = relics[lockIndex];
  if (answers[k] !== r.answer) {
    tone(209);
    buttonFor('answer-' + k).disabled = true;
    label('clue', 'Try again. ' + r.hint);
    return;
  }
  opened |= 1 << lockIndex;
  save();
  tone(681);
  showPattern();
}
function gemIcon(n) {
  return (
    '<span class="token c' + n + '" aria-label="' + glyphNames[n] + '">' + icon(glyphs[n]) + '</span>'
  );
}
function showPattern() {
  let r = relics[lockIndex];
  panel(
    'pattern',
    r.name,
    '<div class="puzzle"><div class="stepTag">2 of 2 · Gem lock</div><h3>' +
      r.answer +
      ' is right! Copy the pattern from left to right.</h3><div class="pattern">' +
      r.pattern.map(gemIcon).join('') +
      '</div><div class="pattern" id="slots"></div><div class="gemKeys">' +
      glyphNames
        .map((name, i) => '<button data-do="gem-' + i + '">' + gemIcon(i) + name + '</button>')
        .join('') +
      '</div><p id="clue" role="status">Tap the matching gems in order.</p></div>',
  );
  paintSlots();
}
function paintSlots() {
  $('slots').innerHTML = relics[lockIndex].pattern
    .map((n, j) =>
      j < sequence.length ? gemIcon(n) : '<span class="token hole">' + (j + 1) + '</span>',
    )
    .join('');
}
function matchGem(n) {
  if (mode !== 'pattern') return;
  const r = relics[lockIndex];
  if (n !== r.pattern[sequence.length]) {
    label('clue', 'Look at shape ' + (sequence.length + 1) + '. Your earlier gems are safe.');
    tone(188);
    return;
  }
  sequence.push(n);
  paintSlots();
  tone(444 + n * 137);
  if (sequence.length < r.pattern.length) {
    label('clue', 'Good! Find the next shape.');
    return;
  }
  tokens |= 1 << lockIndex;
  if (lockIndex) {
    discoveries |= 1 << (3 + ((lockIndex - 1) % 3));
    refreshSites();
    wood += 6;
    stone += 3;
  }
  save();
  burst(P, 0xffce29, 36);
  rewardSound(lockIndex, true);
  panel(
    'prize',
    r.name,
    cabinet() +
      '<h3>New keepsake! ' +
      treasureCount() +
      ' of 7</h3><p>Your glider stays aloft a little longer. ' +
      (lockIndex
        ? 'The safe also held 6 wood and 3 stone.'
        : 'Captain Moss has marked the other six treasures on the ferry chart.') +
      '</p><div class="stack">' +
      option('back', 'Keep exploring', 'play', 'gold') +
      (finishedVoyage()
        ? option('fleet', 'Watch the homecoming', 'ship')
        : option('voyage', 'View collection', 'book')) +
      '</div>',
  );
  showModel('treasure', lockIndex);
}
