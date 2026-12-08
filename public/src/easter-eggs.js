import { cleanWords } from "./letters.js";

// Hidden surprises about Jesus. Verses are from the King James Version.

// Typing one of these as "Your words": after the words, a picture bursts and a verse shows.
const WORD_EGGS = [
    {
        words: ["JESUS", "JESUS CHRIST", "CHRIST", "JESUS LOVES YOU", "JESUS LOVES ME"],
        kind: "cross",
        verse: ["That at the name of Jesus every knee should bow.", "Philippians 2:10"],
    },
    {
        words: ["JOHN 3:16", "JOHN 316"],
        kind: "heart",
        verse: ["For God so loved the world, that he gave his only begotten Son.", "John 3:16"],
    },
    {
        words: ["EMMANUEL", "IMMANUEL"],
        kind: "bethlehem",
        verse: ["They shall call his name Emmanuel, which being interpreted is, God with us.", "Matthew 1:23"],
    },
    {
        words: ["MERRY CHRISTMAS", "CHRISTMAS"],
        kind: "bethlehem",
        verse: ["For unto you is born this day in the city of David a Saviour, which is Christ the Lord.", "Luke 2:11"],
    },
    { words: ["PEACE"], kind: "dove", verse: ["Peace I leave with you, my peace I give unto you.", "John 14:27"] },
    { words: ["AMEN"], kind: "cross", verse: ["Amen. Even so, come, Lord Jesus.", "Revelation 22:20"] },
    {
        words: ["HALLELUJAH", "ALLELUIA", "HALLELUIAH"],
        kind: "kings-crown",
        verse: ["Alleluia: for the Lord God omnipotent reigneth.", "Revelation 19:6"],
    },
    { words: ["KING OF KINGS"], kind: "kings-crown", verse: ["KING OF KINGS, AND LORD OF LORDS.", "Revelation 19:16"] },
    { words: ["HE IS RISEN"], kind: "cross", verse: ["He is not here: for he is risen, as he said.", "Matthew 28:6"] },
    { words: ["LIGHT", "LIGHT OF THE WORLD"], kind: "strobe", verse: ["I am the light of the world.", "John 8:12"] },
];

export const wordEgg = (text) => WORD_EGGS.find((egg) => egg.words.includes(cleanWords(text))) ?? null;

// Drawing a cross: two drawn lines, one standing up and one lying down, that cross each other.
export const CROSS_VERSE = [
    "The preaching of the cross is to them that perish foolishness; but unto us which are saved it is the power of God.",
    "1 Corinthians 1:18",
];

export function drewCross(a, b) {
    if (a.length < 3 || b.length < 3) return null;
    const [p, q] = [a[0], a[a.length - 1]];
    const [r, s] = [b[0], b[b.length - 1]];
    const upright = (from, to) => Math.abs(to.x - from.x) < Math.abs(to.y - from.y) * 0.6;
    const flat = (from, to) => Math.abs(to.y - from.y) < Math.abs(to.x - from.x) * 0.6;
    if (!((upright(p, q) && flat(r, s)) || (flat(p, q) && upright(r, s)))) return null;
    // Where the two straight lines meet, if it's within both.
    const d = (q.x - p.x) * (s.y - r.y) - (q.y - p.y) * (s.x - r.x);
    if (!d) return null;
    const t = ((r.x - p.x) * (s.y - r.y) - (r.y - p.y) * (s.x - r.x)) / d;
    const u = ((r.x - p.x) * (q.y - p.y) - (r.y - p.y) * (q.x - p.x)) / d;
    if (t < 0 || t > 1 || u < 0 || u > 1) return null;
    return { x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) };
}

// Easter Sunday in a year (the Gregorian computus, as Meeus gives it).
export function easterSunday(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
}

// On Christmas and Easter the Big show ends with something extra.
export function feast(now) {
    const sameDay = (date) => date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
    if (now.getMonth() === 11 && (now.getDate() === 24 || now.getDate() === 25)) {
        return {
            kind: "bethlehem",
            verse: ["Glory to God in the highest, and on earth peace, good will toward men.", "Luke 2:14"],
        };
    }
    if (sameDay(easterSunday(now.getFullYear()))) {
        return {
            kind: "words",
            words: "He is risen",
            verse: ["He is not here: for he is risen, as he said.", "Matthew 28:6"],
        };
    }
    return null;
}
