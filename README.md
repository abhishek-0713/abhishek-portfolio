# Abhishek D. Walke: portfolio in React

A responsive, animated, accessible portfolio. Built with React, Vite and Three.js.

## Run it on your computer

1. Install [Node.js](https://nodejs.org) 22 or newer.
2. Open a terminal in this folder and run:

```
npm install
npm run dev
```

3. Open the address it prints, usually http://localhost:5173. Edits show at once.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local site that updates as you edit |
| `npm test` | Tests the prompt lab logic and the skill count |
| `npm run build` | Makes the finished site in `dist/` |
| `npm run preview` | Shows the finished site locally |

`index.html` needs this setup, so double-clicking it shows an empty page.

## Put it on github.io

1. On GitHub, create a **public** repository.
   - Named `YOUR-USERNAME.github.io`, the site opens at `https://YOUR-USERNAME.github.io/`
   - With any other name, it opens at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`
2. In the new repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. In a terminal in this folder:

```
git init -b main
git add .
git commit -m "Add portfolio"
git remote add origin https://github.com/YOUR-USERNAME/REPOSITORY-NAME.git
git push -u origin main
```

4. Open the **Actions** tab. When the run turns green, the site is live. Each later push to `main` updates it.

If the first run failed because step 2 was missed, do step 2 and choose **Re-run jobs**.

## Change the content

All text is in `src/data/`. You should not need to touch a component.

| File | What it holds |
| --- | --- |
| `profile.js` | Name, introduction, links, About, menu |
| `skills.js` | Skill groups. Each item is one floor of a 3D tower |
| `workflow.js` | The three AI workflow tabs and their prompts |
| `projects.js` | Main projects and GitHub projects |
| `experience.js` | Jobs. The staircase adds one step per month by itself |

To offer your resume as a download, put `resume.pdf` in `public/` and set `resume: './resume.pdf'`
in `profile.js`. Your current resume shows your phone number, so decide first if that can be public.

## How the code is organised

```
src/
  main.jsx               starts React
  App.jsx                order of the sections
  context/               choices shared by the page and the 3D scene (one reducer)
  components/            Section, Stage and CopyButton are reused by the others
  hooks/                 which section is on screen, for the menu
  data/                  all text
  lib/                   prompt lab logic and its tests
  three/
    palette.js           block colours
    formations.js        the 3D models: where each of the 256 blocks goes
    scene.js             renderer, light, flights between models, pointer
    SceneProvider.jsx    connects React to the scene
  styles/                base.css has colours and layout, sections.css the rest
```

React never draws 3D frames. It passes choices to the scene, and the scene reports back
only when the block being pointed at changes, so scrolling stays light.

## Accessibility

- Works by keyboard, with visible focus, a skip link and arrow keys in the tabs.
- The Pause button stops all motion. It starts paused if the device asks for reduced motion.
- 3D models are hidden from screen readers, because the text beside them says the same.
- Without WebGL, the page shows its text in one column.
