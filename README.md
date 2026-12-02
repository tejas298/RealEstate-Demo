# Saniket Builders: concept website with a 3D experience

This is a pitch redesign of [saniket.com](https://saniket.com). It reuses Saniket's content, images, palette (navy `#0f172a`, sky `#a9cbec`, blue `#0284c7` on `#f8fafc` with the 80 px grid background), Outfit type, glass header and footer. It adds:

- **3D Experience**: an interactive tower where you can click a floor, read its 2D plan and 3D cut-away, and walk into furnished rooms. It is an illustrative model with sample ₹ prices.
- **Project pages**: a hero, "At a Glance" flip cards, amenities, filterable floor plans with a full-screen viewer, a gallery slider, a location map, and an EMI calculator in ₹.
- **Home slider** of the projects, a **map of project locations**, a **redevelopment process** section, **team bios** in pop-ups, and **career openings** with filters.

The bar at the top of every page says this is a concept and not the official website. Enquiry buttons link to Saniket's own portal (enquiry.saniket.in).

Content: `src/data/saniket.js`, images: `public/saniket/` (resized from saniket.com).

---

# Skyline Residences: interactive 3D real-estate site

A multi-page property website (Roboto type) with:

- **Home**: full-width image slider, builder profile strip, project highlights, interior photos, amenities, location and other projects
- **Explore 3D**: the interactive building → floor → room explorer described below
- **Plans & Prices**: unit types with plans, a filterable price list and an EMI calculator
- **Amenities**, **Gallery** (filters and a full-screen slider), **Location** (map and distances), **Projects** (builder portfolio), **About** (builder story, stats, milestones) and **Contact** (enquiry form and FAQ)

Site content (builder, projects, amenities, FAQs) lives in `src/data/site.js`. The photos in `public/images/` are rendered from the 3D model. To render them again after changing the building, run `npx vite` and then `node tools/render-images.cjs 5173`. You can also replace them with real photos that use the same file names.

A property website where buyers can:

1. **Explore the building in 3D.** Orbit the tower, hover a floor to see how many units are free, and click it to open that floor.
2. **Pick a floor and read its plan.** Use the floor selector (the lift-style panel) or the list. Each floor has a dimensioned **2D floor plan** (walls, doors, windows, unit outlines and sale status) and a **3D dollhouse** view of the same floor.
3. **Step into any room in 3D.** Click a room on the plan or in 3D to open it, furnished. You can view it three ways: *Orbit*, *Eye level* (look around from standing height) and *Top*. Walls between you and the room turn see-through automatically.

The side panel shows unit prices, availability, room sizes (m² and ft²), finishes, amenities and specs. There is also a *Book a visit* enquiry form.

Built with [Three.js](https://threejs.org) and [Vite](https://vitejs.dev), using plain JavaScript with no framework. It needs no 3D model files: every model and floor plan is generated from one data file.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/, can be hosted anywhere (Netlify, Vercel, GitHub Pages, S3…)
```

## Add your own property

Edit **`src/data/building.js`**:

| What | Where |
| --- | --- |
| Building name, address, amenities, specs | `BUILDING` |
| Number of floors and which layout each uses | `FLOORS` / `TOTAL_FLOORS` |
| Room layout of a floor (rectangles in metres, plus doors, windows and balconies) | `LAYOUTS` |
| Unit types, sizes, base prices | `UNIT_TYPES` |
| Sold / reserved / available | `unitsFor()` (replace with data from your CMS/API) |

A room is just:

```js
{ key: 'bed2', name: 'Bedroom 2', type: 'bedroom', x: 7, y: 8.6, w: 5, d: 7.4,
  doors: [{ side: 'n', at: 0.4, width: 0.9 }],
  windows: [{ side: 's', at: 1.2, width: 2.6 }] }
```

From that, the 2D plan, the 3D floor, the 3D room (walls, glazing, door leaves, flooring material) and the furniture layout are all generated automatically. You only declare each door on one room, and it is cut through the neighbouring room's wall as well.

### Using real architect models
If you have real CAD/BIM exports, convert them to **glTF/GLB** (Blender, SketchUp and Revit can all do this). Then load them with `GLTFLoader` in `src/three/scenes.js` in place of the generated geometry, for example one GLB per room or per floor. The UI, routing and floor and room selection stay the same.

## Project structure

```
index.html              page shell
src/main.js             site shell & router (#home, #plans, … #floor-3-room-A-living)
src/pages.js            marketing pages
src/explore.js          3D explorer UI and side panel
src/data/site.js        builder, projects, amenities, location, FAQ
src/site.css            marketing page styles
tools/                  renders public/images from the 3D model
src/style.css           styles (responsive, light/dark)
src/data/building.js    all property data
src/ui/plan2d.js        SVG floor-plan renderer
src/three/viewer.js     renderer, camera, controls, picking
src/three/scenes.js     building exterior, floor dollhouse, single room
src/three/rooms.js      walls / openings / furniture placement
src/three/furniture.js  procedural furniture
src/three/materials.js  procedural textures & materials
```

## Next steps you may want
- Connect the enquiry form to email or a CRM (see the bottom of `src/main.js`).
- Load unit availability and prices from an API or headless CMS.
- Add photos or 360° panoramas per room next to the 3D view.
