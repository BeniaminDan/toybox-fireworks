import { TAU } from "./maths.js";
import { C } from "./colours.js";
import { ring } from "./shapes.js";
import { spread } from "./burst.js";
import { writing } from "./letters.js";

// Stars that write hang still for a while so the words can be read.
const HANG = { fall: 0.1, life: 3.2, size: 3 };
const COUNT_GAP = 0.8; // seconds between the numbers of a countdown

const clockText = (now) => now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

// The year about to start in December, otherwise this one.
export const newYear = (now) => now.getFullYear() + (now.getMonth() === 11 ? 1 : 0);

export function greeting(now) {
    const hour = now.getHours();
    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 18) return "Good afternoon";
    if (hour >= 18 && hour < 22) return "Good evening";
    return "Good night";
}

// Stars along a line from the middle out to `length`, pointing at `angle` (0 = up, clockwise).
function hand(angle, length, count) {
    return Array.from({ length: count }, (_, i) => {
        const at = (length * (i + 1)) / count;
        return [Math.sin(angle) * at, -Math.cos(angle) * at];
    });
}

// Shells that write: the time, a clock face, a new year countdown, a greeting, your own words.
// `special` keeps them out of Mix; `own` ones are made in Make your own, not picked. `booms` are later bangs, as [seconds, size].
export const WORDS = [
    {
        id: "time",
        name: "Time",
        special: true,
        previewAt: 2,
        burst(s) {
            spread(s, writing(clockText(s.now)), { colour: s.tint(s.main), ...HANG });
        },
    },
    {
        id: "clock",
        name: "Clock",
        special: true,
        previewAt: 2,
        burst(s) {
            const { now } = s;
            const seconds = now.getSeconds();
            const minutes = now.getMinutes() + seconds / 60;
            const hours = (now.getHours() % 12) + minutes / 60;
            const face = { colour: s.tint(s.main), ...HANG };
            spread(s, ring(48, 1, 0), { ...face, size: 1.6 });
            for (let mark = 0; mark < 12; mark++) {
                spread(s, hand((mark * TAU) / 12, 0.86, 1), { ...face, size: mark % 3 ? 2.4 : 3.6 });
            }
            spread(s, hand((hours * TAU) / 12, 0.5, 6), { colour: s.tint(C.white), ...HANG, size: 3 });
            spread(s, hand((minutes * TAU) / 60, 0.76, 9), { colour: s.tint(C.white), ...HANG, size: 2.6 });
            spread(s, hand((seconds * TAU) / 60, 0.82, 10), { colour: s.tint(C.red), ...HANG, size: 1.6 });
        },
    },
    {
        id: "new-year",
        name: "New year",
        special: true,
        previewAt: 3.4,
        booms: [1, 2, 3].map((n) => [n * COUNT_GAP, n === 3 ? 1.8 : 0.6]),
        burst(s) {
            ["3", "2", "1"].forEach((sign, n) =>
                spread(s, writing(sign, { dot: 0.16 }), {
                    colour: s.tint(n === 2 ? C.gold : C.white),
                    wait: n * COUNT_GAP,
                    drag: 6,
                    fall: 0.1,
                    life: COUNT_GAP,
                }),
            );
            const big = { wait: 3 * COUNT_GAP, drag: 3 };
            spread(s, writing(String(newYear(s.now)), { dot: 0.18 }), {
                colour: s.tint(C.gold),
                ...big,
                fall: 0.15,
                life: 3.4,
                size: 3,
            });
            spread(s, ring(70, 1, 0), { colour: s.main, ...big, life: 2.6, strobe: 9, trail: 6 });
            spread(
                s,
                ring(50, 1, 0).map(([x, y]) => [x * 1.3, y * 1.3]),
                {
                    colour: s.second,
                    ...big,
                    life: 2.4,
                    strobe: 12,
                },
            );
        },
    },
    {
        id: "greeting",
        name: "Greeting",
        special: true,
        previewAt: 2,
        burst(s) {
            spread(s, writing(greeting(s.now)), { colour: s.tint(s.main), ...HANG });
        },
    },
    {
        id: "words",
        name: "Your words",
        special: true,
        own: true,
        previewAt: 2,
        burst(s) {
            spread(s, writing(s.words || "Hello"), { colour: s.tint(s.main), ...HANG });
        },
    },
];
