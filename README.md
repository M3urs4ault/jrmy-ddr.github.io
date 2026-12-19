# Jeremy “M3urs4ault” Adduru — Software Developer

I’m Jeremy Adduru, a BSIT student at PUP. This portfolio brings together my own projects and the web and desktop apps I’ve worked on with teams. I want to explore other programming languages, deepen my web development skills and try building games.

[Open the portfolio](https://m3urs4ault.github.io/jrmy-ddr.github.io/) · [Run the examples](https://m3urs4ault.github.io/jrmy-ddr.github.io/#projects)

![Four project cards showing a campus guide search, a fountain map, a water report and an IPv4 subnet calculation](docs/projects.png)

## Projects

I was the main programmer on the three team projects below. I built OctetForge as a personal project.

### [SINTA COMPASS](https://github.com/M3urs4ault/sinta-compass)

Where do you go if you lose your student ID? Our team built a searchable guide to campus offices and procedures at PUP Santa Maria, Bulacan. Students can search approved guides and selected pilot guides still under review.

I worked on the search interface and Flask backend. Keeping the visibility rules in the API means a change to a search filter can’t expose a draft.

**Group 2** · Python, Flask, JSON · [Live demo](https://electives-final-project.onrender.com/)

### [School Drinking Fountain Monitor](https://github.com/M3urs4ault/dsa-programming-project/tree/main/Data%20Structures%20and%20Algorithms)

Students can find a fountain on a campus map and review its water tests. Staff can log maintenance and archive older results. Try searching for `lounge` in the student dashboard to find fountain `F-0002`.

I worked on the Python logic and Tkinter map. The lookup accepts a landmark because students may never see a fountain’s ID until they find it on the map.

**Syncrew** · Python, Tkinter, Pillow

### [Water Relief Ticketing System](https://github.com/M3urs4ault/dsa-programming-project/tree/main/Programming%203)

Residents can report a water problem and check its status with a ticket ID and contact number. The program suggests a category from the description. For example, “Tumutulo ang tubo” suggests a pipe leak.

I worked on the terminal menus and ticketing logic. If someone reports “dirty water and a leak,” the program asks which issue to prioritize.

**Syncrew** · Python, JSON

### [OctetForge](https://github.com/M3urs4ault/OctetForge)

Check an IPv4 subnet from a host address and prefix. Try `192.168.10.70/26` for 62 usable hosts, then change the last octet to 63 to cross a subnet boundary.

**Command line** · Python, ipaddress, pytest

## How the portfolio works

Open `index.html` directly. The site uses semantic HTML, CSS and vanilla JavaScript with no build step. Newsreader, Inter and JetBrains Mono are self-hosted Latin subsets from Fontsource. Their SIL Open Font Licenses are in `fonts/`.

Each **Try example** button opens a native dialog. The input updates both the result and its project card. The three team examples use small local samples. OctetForge calculates subnets in JavaScript for prefixes /1 through /30. None of these examples submits or saves information. Open **Project notes / Architecture** for my role, what I learned and what I’d improve.

## Checks

With Node.js and Edge on Windows or Chrome on Linux, run these commands in the site folder.

```sh
npm install --no-save --no-package-lock --ignore-scripts playwright@1.66.1 axe-core@4.14.1
node check-portfolio.cjs
node check-portfolio.cjs --external
```

[GitHub Actions](https://github.com/M3urs4ault/jrmy-ddr.github.io/actions/workflows/portfolio.yml) checks keyboard focus, responsive layouts, example results, anchors and local assets. Playwright runs axe on the page and all four expanded dialogs at mobile and desktop widths. Check the artwork contrast and screen-reader announcements manually.

Public links run on pushes to main, manual runs and a weekly schedule. A 403, 429 or 999 response raises a warning for manual review. Other unsuccessful responses fail the check.
