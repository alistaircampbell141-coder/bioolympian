[README.md](https://github.com/user-attachments/files/35526503/README.md)
# BioOlympian

BioOlympian is a responsive anatomy and physiology study site for Science Olympiad students. It runs as a static site with no build step. The viewer and page logic live in `index.html`; curated organ and structure guides live in `anatomy-guides.js`; process walkthroughs, flashcards, and question additions live in `study-content.js`.

## Preview

The anatomy guides load without a module fetch so the page can be opened as a local file, but the Three.js viewer and detailed atlas need a browser with WebGL and internet access. For the most reliable local preview with Node.js, run:

```powershell
node preview-server.js
```

Then open `http://localhost:8000`. If the high-detail atlas is unavailable or takes more than 35 seconds, the page switches to its built-in study model and tells you what happened instead of staying on a loading message.

## Included

- A six-step sign-up flow shown when the site first opens (name, email, phone, age, level of learning, how you found BioOlympian), one question per page with a progress bar, Back and Continue. The profile is saved in that browser's local storage only; the profile button in the top bar reopens it for editing. The flow lives in `onboarding.js`.
- Personalization (`personalize.js`): the sign-up's level of learning, age and competitions (Science Olympiad, USABO, IBO, ISEF, Brain Bee, HOSA, AP/IB Biology, MCAT, or a free-text study goal) set a Foundations, Core or Advanced difficulty tier and a plan. The tier changes the hero, study roadmap, question pool and round length, and how much of each organ guide opens by default; the plan tab shows a hub for each chosen goal, and the atlas starts on the most relevant system. A difficulty switch in the hero overrides the tier.
- Interactive Three.js 3D reference atlas with male and female reference models, selectable body-system layers, orbit/zoom controls, structure selection, focus highlighting and breathing/heartbeat motion
- Clicking a named model structure updates its field notes; the complete guide adds anatomy, physiology, system connections, Olympiad focus, common mix-ups, a self-check and further-reading links. Every organ key used in the system views has a dedicated guide; other selectable atlas meshes get study notes tailored to their tissue layer.
- Eleven atlas views: circulatory, respiratory, nervous, digestive, immune, skeletal, muscular, urinary, endocrine, reproductive and integumentary; the integumentary view includes a layered skin cutaway in the built-in model
- Built-in schematic fallback if the model file cannot load
- 35 searchable process walkthroughs filterable by organ system and named organ/structure; each opens a step-linked, orbitable Three.js schematic model tailored to the process (mechanisms such as asthma, spirometry, enzyme specificity, celiac disease, lipid absorption, antigen presentation, vaccination and immediate hypersensitivity)
- Topic-scoped 5/10/20-question rounds, five-minute sprints, eight clinical-reasoning cases, explanations, score breakdowns, local personal bests and a missed-question review list
- 84 active-recall cards across current-event and supplemental decks; 102 organ/structure guides with 533 named part notes, covering tissue-level structure, physiology, disease mechanisms, cross-system effects and Olympiad pro details
- A daily four-part study checklist saved in the browser, alongside local saved organ notes, a searchable topic glossary and an eight-stage Olympiad roadmap
- Formal names for atlas structures and transparent notes where a source mesh represents a grouped region rather than separately segmented muscles, bones or vessels
- A 2027 event hub with official Science Olympiad links and a clear reminder to follow the current rules manual

## 3D model source and attribution

The model viewer loads the male and female GLB files from the open-anatomy-3d 0.1.0 jsDelivr package. Each download is approximately 7.6–8.1 MB. The atlas contains up to 147 named meshes across the two reference models, with about one million triangles per body. Its female reference uses Human Reference Atlas organs, including uterus, ovaries, uterine tubes, vagina and mammary tissue, fitted to a representative adult body. This provides an anatomically useful reference while recognizing that no single model represents all bodies. Model loading needs an internet connection. The site includes a simplified built-in study model for when the GLB request fails.

Required model credit (CC BY 4.0):

> Anatomy: BodyParts3D © The Database Center for Life Science (CC BY 4.0); female organs: Human Reference Atlas 3D Reference Organs, HuBMAP (CC BY 4.0); female body: MakeHuman (CC0). Modified by open-anatomy-3d (https://github.com/MervinR07/open-anatomy-3d), CC BY 4.0.

The same attribution appears in the site’s References & scope section. Read the [full attribution and source details](https://github.com/MervinR07/open-anatomy-3d/blob/main/ATTRIBUTION.md) before redistributing model files or publishing a modified copy. The models are educational reference anatomy, not clinical scans or medical advice.

## Publishing notes

The static page loads Three.js 0.160.0, Open Anatomy model files, and Bricolage Grotesque / Atkinson Hyperlegible fonts from CDNs. Host `index.html` on any static host over HTTPS. CDN access is required for the interactive Three.js viewer and detailed atlas; if the model CDN is unavailable, the page shows its built-in schematic model. No server-side accounts or storage are used; the sign-up profile, saved notes and quiz bests stay in that browser’s local storage.

The 2027 event hub prioritizes respiratory, digestive and immune systems and labels wider A&P content as supplemental. The Olympiad scope changes by season and may differ by division; check the linked official event page, current Rules Manual and posted clarifications. OpenStax *Anatomy & Physiology 2e* is linked in the reference shelf to support deeper reading in the current focus areas.
