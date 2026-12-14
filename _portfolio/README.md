# Maintaining the portfolio

GitHub Pages serves the HTML directly. No build or package installation is needed. The original AcademicPages sources remain in the repository, excluded from the published site by the root configuration. Preserve the existing files folder when updating. Older talks still link to the slides there.

## New work

Edit the biography, research summaries, talks, and contact details in the root index.html. The research topics open the corresponding dialog elements at the end of the page. Styles live in assets/site.css. Replace both CV PDFs in files when updating the CV so that old links keep working. Use the public CV without private contact information.

To add a publication, append an object to _portfolio/pubs.json, using the existing fields and a stable DOI link. Set preprint to true for preprints. Use the reviewed flag for reviewed preprints. Replace the preprint record when a paper appears in a journal. To change homepage selections, update the zero-based entries in the highlights and code dictionaries in _portfolio/render.py. Keep existing array positions intact when adding new entries.

Run `python3 _portfolio/render.py` from the repository root. This updates the selected papers and rebuilds publications/index.html with the current header and footer. Review both HTML files before committing. The published site has no Python dependency.

## Preview

Run `python3 -m http.server 8000` from the root. Visit http://localhost:8000 and http://localhost:8000/publications/. Check phone widths, the archive filters, and the CV links.

## Artwork and motion

The homepage uses the supplied professional portrait in color in About and in grayscale with an SVG silhouette at the top. When changing the photo, update both the WebP and the outline in index.html. The other personal photos come from the original site. The study panels use illustrative artwork.

The moving waves and the interactive cortical model are drawn in assets/motion.js. The brain uses sampled fsaverage5 points in assets/cortex.js. The animated highlights are illustrative. Preserve the FreeSurfer notice in that script and the complete license in assets/cortex-license.txt. Motion respects the visitor’s reduced motion settings.

DM Sans and Space Grotesk are self-hosted with their Open Font Licenses in assets.

## Contact form

The form in index.html uses the public, opaque FormSubmit identifier. Keep private addresses, activation links, and archive keys out of the website and the CV. Change the shared footer in index.html and rerun the publication generator to refresh both pages. If the site changes domain, activate the new origin and test delivery to the recipient before sharing the link. Submissions include a reply address, topic, name, and message. A honeypot filters basic automated submissions. The page only clears the form after FormSubmit confirms acceptance.
