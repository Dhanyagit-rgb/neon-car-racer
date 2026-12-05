# Neon Car Racer

A small 3D browser racing game served by a Java HTTP server.

## Requirements
- Java 17 or newer
- Internet connection the first time you load the game (Three.js is loaded from a CDN)

## Run on Windows
1. Install Java 17+ and make sure `java` and `javac` work in Command Prompt.
2. Extract this ZIP.
3. Open Command Prompt inside the `neon_car_racer` folder.
4. Run:
   ```bat
   javac -d out src\main\java\GameServer.java
   java -cp out GameServer
   ```
5. Open http://localhost:8080 in your browser.

## Run on macOS / Linux
1. Install Java 17+.
2. Extract this ZIP and open a terminal in the `neon_car_racer` folder.
3. Run:
   ```bash
   javac -d out src/main/java/GameServer.java
   java -cp out GameServer
   ```
4. Open http://localhost:8080 in your browser.

## Controls
- Left / Right arrows or A / D: steer
- Enter: start or restart
- P: pause / resume

## Project structure
- `src/main/java/GameServer.java` — Java web server
- `src/main/resources/public/index.html` — page structure
- `src/main/resources/public/style.css` — neon styling
- `src/main/resources/public/game.js` — 3D game logic

The Java server serves the website. The browser uses JavaScript and Three.js for real-time 3D rendering; browsers do not run Java applets.
