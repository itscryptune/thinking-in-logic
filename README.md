# Thinking in Logic

We built this for [Hack Club Explorables](https://explorables.hackclub.com/).

It's a small interactive website where you can flip switches, see how logic gates work and learn how computers add numbers. You can also build your own circuits and see what happens.

## Run it locally

The site uses HTML, CSS and JavaScript.

With Python 3 installed, open a terminal in the folder containing `index.html` and run

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/) in your browser. On Windows, use `py` if `python` isn't available.

## Run the tests

With Node.js 22 or later installed, run

```sh
node --test
```

The tests check the logic gates, all 256 pairs of four-bit numbers and how the playground handles incomplete or invalid circuits.

## Disclosure
I used AI for learning and assistance at some places for guidance, planning, doubt solving, and error debugging. The development process is recorded in my `devlog.md`