SHEENU BIRTHDAY SITE - how to finish it
========================================

1. ADD YOUR PHOTOS  (folder: assets/images/)
   Replace these files with your own, keeping the SAME names:
     photo1.jpg ... photo7.jpg   -> the 7 scrapbook photos
     flashbang-photo.jpg         -> the small picture the flashbang comes out of
     fullscreen.jpg              -> the full-screen photo page
   (Other names or .png files are fine too - just change the names in config.js.)

2. ADD YOUR MUSIC  (folder: assets/music/)
   Put in mp3 files with these names (or change the names in config.js):
     landing.mp3      -> password page
     scrapbook.mp3    -> VOTORVOT MUBARAK page
     fullscreen.mp3   -> full-screen photo page
     choice.mp3       -> "who is the best person" page
     note.mp3         -> the final note page
   Each one loops forever and fades in/out between pages.
   The flashbang page has no music on purpose.
   A missing file is just silent, nothing breaks.

3. ADD THE SOUND EFFECTS  (folder: assets/sounds/)
     flashbang.mp3    -> the meme flashbang sound
     splat.mp3        -> tomato splat sound
   If these are missing, the site makes its own bang and splat sounds,
   but the real meme sound is funnier.

4. WRITE YOUR TEXT  (file: config.js)
   Open config.js in any text editor (Notepad is fine). Change:
     - the 7 little notes next to the scrapbook photos (keep them short)
     - finalNote: the big letter on the last page
     - any other text, the password, or the music volume
   Only change the words inside the quotes ' ' or backticks ` `.

5. TEST IT
   Double-click index.html to open it in Chrome.
   - Music only starts after the first key press or click: browsers block
     sound until you interact with the page. She'll type the password first,
     so that's when the music starts.
   - Fonts load from the internet, so be online.
   - Shortcuts for checking one page without redoing everything: add one of
     these to the end of the address and reload:
       #flash   #scrap   #full   #choice   #note
     (e.g. .../index.html#note)

6. SEND IT TO HER
   Easiest: put the whole folder on GitHub Pages (same steps as the stock
   planner site: new public repository, upload EVERYTHING in this folder
   including the assets folder, then Settings -> Pages -> main -> / (root)).
   Then send her the link. Tell her to open it on her laptop in Chrome.

Wrong password: "sheem" (any capitals). Anything else gets tomatoes.
