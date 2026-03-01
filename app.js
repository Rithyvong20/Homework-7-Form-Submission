const express = require('express');
const path = require('path');
const fs = require('fs');
const multiparty = require('multiparty');
const hbs = require('hbs');

const app = express();
const PORT = 3000;

// use hbs
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// register layout folder as partials
hbs.registerPartials(path.join(__dirname, 'views/layouts'));

// serve static files (so image show)
app.use(express.static(path.join(__dirname, 'public')));

// make uploads folder if not exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// show home page
app.get('/', (req, res) => {
  res.render('register');
});

// show register page
app.get('/register', (req, res) => {
  res.render('register');
});

// handle form submit
app.post('/register', (req, res) => {

  const form = new multiparty.Form(); // parse form

  form.parse(req, (err, fields, files) => {

    if (err) return res.send('form error');

    const fullName = fields.fullName ? fields.fullName[0] : '';
    const email = fields.email ? fields.email[0] : '';
    const courseTrack = fields.courseTrack ? fields.courseTrack[0] : '';

    const uploaded = files.profilePic ? files.profilePic : null;

    if (!uploaded || uploaded.length === 0) {
      return res.send('no file uploaded');
    }

    const file = uploaded[0];
    const tempPath = file.path;
    const originalName = file.originalFilename;

    const allowed = ['.jpg', '.jpeg', '.png'];
    const ext = path.extname(originalName).toLowerCase();

    if (!allowed.includes(ext)) {
      fs.unlinkSync(tempPath);
      return res.send('only jpg jpeg png');
    }

    const newName = Date.now() + '_' + originalName;
    const finalPath = path.join(uploadsDir, newName);

    fs.rename(tempPath, finalPath, (moveErr) => {

      if (moveErr) return res.send('save error');

      const imagePath = '/uploads/' + newName;

      res.render('profile', {
        fullName,
        email,
        courseTrack,
        imagePath
      });

    });

  });

});

app.listen(PORT, () => {
  console.log('server running http://localhost:' + PORT);
});