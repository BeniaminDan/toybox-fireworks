<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="">

# Fireworks

Tap the sky and send up fireworks over a quiet town.

[![Play it now](https://img.shields.io/badge/Play_it_now-fireworks.beniamindan.com-f2a65a?style=for-the-badge&labelColor=11162e)](https://fireworks.beniamindan.com)
[![More toys](https://img.shields.io/badge/More_toys-Playground-f4efe6?style=for-the-badge&labelColor=11162e)](https://beniamindan.com/playground)

<a href="https://fireworks.beniamindan.com"><img src=".github/demo.webp" width="800" alt="Fireworks bursting over a city at night: round ones, a big one, a line of them and two hearts"></a>

</div>

## How to play

- **Tap the sky** to send one up. **Hold still** for a bigger one, longer for a huge one.
- **Drag across the sky** to draw a line of up to 40 of them. **Tap the ground** for a fountain.
- **Kind** picks the firework, from peonies and willows to hearts, cats, a clock and the time. **Mix** sends a different one each time, and you can choose what goes in it.
- **Make your own** puts together your own firework, or writes your words in the sky.
- **Settings** change colour, size, sparks, trails, wind and slow motion. **Big show** plays a whole show, and **Scene** moves you from the harbour to the hills, the snow, the seaside, the river or paper.

Leave it alone for a few seconds and a show starts by itself. A few words and drawings hide a surprise.

## How it works

Every burst is a set of sparks with a speed, a colour and a life. Gravity, drag and wind move them, and each kind of firework is just a different way of throwing them out: a ball, a ring, the outline of a heart, or the dots of a letter. The scenery is painted once, so only the sparks are drawn every frame.

## Run it on your computer

You need [Node.js](https://nodejs.org). There's no build step. `npm install` only copies the shared toolbar into `public/`.

```sh
npm install
npm start   # serves public/ at http://localhost:3000
npm test
```

A few of the sounds come from the SFX Kit by Wyzowl (CC0), as bundled in [fastmotion](https://github.com/tahavsn/fastmotion).

## License

[MIT](LICENSE). Feel free to fork it.
