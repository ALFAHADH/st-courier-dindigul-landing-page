ST Courier — Dindigul Bus Stand Branch (Landing Page)
A small single-page landing site for ST Courier Private Limited — Dindigul Bus Stand Branch (DDL). Built with React + Vite. Includes language toggle (English / Tamil / both), contact/pickup form, and contact & location metadata for search engines.

Live demo: (self-hosted repository — deploy to Netlify/Vercel or run locally)

Quick start
The actual project is inside the st-courier-react folder. Copy-paste commands below assume you are at the repository root.

Install dependencies
cd st-courier-react
npm install
Start development server (hot-reload)
npm run dev
Open http://localhost:5173 (Vite default dev port). If your terminal shows a different port, use that.

Build for production
npm run build
Build output will be in st-courier-react/dist.

Preview production build locally
npm run preview
# or
npm start
Vite preview serves the built dist folder. Default preview port is typically 5173 — check the terminal output.

Available npm scripts
Run these from the st-courier-react directory:

npm run dev — start Vite dev server (fast HMR).
npm run build — build optimized production files to dist.
npm run preview — locally preview the production build.
npm start — same as npm run preview (defined in package.json).
npm run lint — run ESLint checks (project includes ESLint config).
Docker
A simple Dockerfile is included at st-courier-react/Dockerfile. It uses node:24-alpine.

Important note: The Dockerfile as provided runs npm start (Vite preview). The preview command serves the built dist files. To run preview inside Docker you should build the project beforehand or adjust the Dockerfile to build during image creation.

Recommended ways:

A) Quick local image (build first locally)

# from repo root
cd st-courier-react
npm install
npm run build

# build image
docker build -t st-courier-react .

# run container (map preview port)
docker run --rm -p 5173:5173 st-courier-react
Then open http://localhost:5173 (adjust port if Vite outputs a different one).

B) Build inside Docker (recommended for production images) Replace or extend Dockerfile steps to run npm run build during the image build stage. Example (multi-stage):

# build stage
FROM node:24-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# production stage
FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
Then build and run exposing port 80:

docker build -t st-courier-react:prod -f Dockerfile.prod .
docker run --rm -p 80:80 st-courier-react:prod
Project structure (important files)
st-courier-react/
package.json — scripts, dependencies (React, Vite).
index.html — page title, meta tags and JSON-LD local business data.
src/main.jsx — React entry point.
src/App.jsx — main app component (language toggle, contact/pickup form). Contains the phone/whatsapp/address constants at the top — edit here to change displayed contact details.
src/* — CSS and other assets.
vite.config.js — Vite config (React plugin).
Dockerfile — simple image that runs npm start (preview).
Where to update common text:

Phone, WhatsApp, address and map source are defined as constants at the top of src/App.jsx. Edit them to update contact details displayed on the site.
Metadata (title/description/og tags) are in st-courier-react/index.html.
Customization & handy tips
Language preference is saved to localStorage key st_lang.
To change the language defaults or labels, update the UI in src/App.jsx.
Fonts are loaded via Google Fonts from index.html. Replace or remove them if needed.
For search engine optimization, edit the JSON-LD block and meta tags in index.html.
Deployment
Common options:

Vercel / Netlify: connect your repo and set the build command to npm run build and the publish directory to st-courier-react/dist (or configure project root).
GitHub Pages: build (npm run build) and push the contents of dist to gh-pages branch, or use a CI step to deploy.
Docker: build a production image that serves dist via nginx (recommended for a single static image).
Troubleshooting
If the site does not appear on http://localhost:5173, check terminal for the actual Vite port (it may vary). Use the port shown in the server logs.
If npm run preview fails inside Docker because dist is missing, run npm run build before starting preview or build inside the image (see Docker section).
Node version: Dockerfile uses Node 24 alpine. Using Node 18+ or 20+ locally is generally fine; if you encounter npm/node issues, try Node 18/20/24.
Contributing
Contributions are welcome. Suggested workflow:

Fork the repository and create a feature branch.
Make changes and run npm run dev to verify.
Run npm run lint and fix any lint issues.
Open a pull request describing your changes.
License
No license file included. If you plan to publish or share this project, add a LICENSE file (for example MIT) and update this section.

