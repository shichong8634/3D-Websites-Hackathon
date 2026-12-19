# The-Cartridge-Shelf----Yunlong_Wang

**The Cartridge Shelf** is an interactive 3D personal website for showcasing my Nintendo Switch game collection. Instead of displaying games as a traditional list of images, the project presents them as 3D game cartridges that users can explore and interact with.

The website also serves as the test target for an undergraduate research project comparing the performance of HTTP/1.1, HTTP/2, and HTTP/3.

## Features

* Interactive 3D cartridge shelf
* Nintendo Switch game collection
* Drag and explore the 3D scene
* Clickable game cartridges
* Game information panels
* Arcade-style screenshot gallery
* Interactive screenshot viewer
* Dynamically generated game labels
* About page
* HTTP/1.1, HTTP/2 and HTTP/3 research connection

## Technologies Used

* JavaScript
* HTML
* CSS
* Three.js
* WebGL
* Node.js
* Express.js
* Vercel

## The Cartridge Shelf

The Home page displays Nintendo Switch game cartridges arranged on a 3D shelf.

Users can drag the scene and interact with individual cartridges. When a cartridge is selected, it moves forward and displays additional information about the game.

The text displayed on the cartridges is generated dynamically using HTML Canvas and then used as a texture in the Three.js scene.

## The Arcade Gallery

The Gallery page contains eight arcade-style displays arranged in a 3D scene.

Each display represents a different game and shows a screenshot from my personal game collection.

When a display is selected, it turns on and opens a scrollable collection of screenshots for that game.

The screenshot viewer uses standard HTML and CSS instead of WebGL because a normal scrollable interface was more suitable for this part of the website.

## How It Works

1. Nintendo Switch games are displayed as 3D cartridges.
2. Users can drag and explore the 3D scene.
3. Three.js raycasting is used to detect selected objects.
4. Selected cartridges move forward using smooth animation.
5. Game information is displayed when a cartridge is selected.
6. The Gallery page uses 3D arcade-style displays for game screenshots.
7. Clicking a display opens a horizontal screenshot viewer.
8. Game titles and labels are generated dynamically using HTML Canvas.

## Research Connection

This website is also used as the target website for an undergraduate research project comparing web performance using:

* HTTP/1.1
* HTTP/2
* HTTP/3

The project therefore combines a personal gaming website with a practical web performance research environment.

## What I Learned

Through this project, I learned how to:

* Create interactive 3D websites using Three.js
* Use WebGL through Three.js
* Use raycasting for 3D object interaction
* Generate textures using HTML Canvas
* Combine 3D elements with HTML and CSS
* Run JavaScript ES modules using a local web server
* Deploy a web application using Vercel

One of the main challenges was making the 3D objects feel like actual game cartridges rather than generic 3D shapes. Designing the interaction around objects from my own game collection helped make the website more personal and interactive.

## Web App

https://devpost.com/software/the-cartridge-shelf

## YouTube video demonstration link

https://www.youtube.com/watch?v=Oy01lopLcTg&list=PLXygxKw3MIOM


## Hackathon Project

This project was originally created for a 3D web development hackathon.

The idea was to transform a traditional personal Nintendo Switch game collection website into an interactive 3D experience.
You can also view the detailed content of the project I submitted on the devpost official website, which can be found at: https://devpost.com/software/the-cartridge-shelf

![Screenshots of the application in operation](screenshot/Screenshots of the application in operation.png)

## Author

Yunlong Wang
Third-Year Computing Student
Griffith College Dublin

