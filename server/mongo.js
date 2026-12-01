// require('dotenv').config()
import 'dotenv/config';
import { MongoClient, ServerApiVersion, ObjectId } from 'mongodb';
import express from 'express';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const app = express();
const uri = process.env.MONGO_URI;

const PUBLIC_DIR = join(__dirname, '../public');
const FIGURES_DIR = join(PUBLIC_DIR, 'figures');
const UPLOADS_DIR = join(PUBLIC_DIR, 'uploads');

fs.mkdirSync(FIGURES_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.use(express.static(PUBLIC_DIR));
app.use(express.json({ limit: '25mb' }));

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
const db = client.db('hotel');
const collection = db.collection('items');

function slugify(text) {
  return (text || 'unnamed-figure')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'unnamed-figure';
}

function saveUploadedPhoto(imageData, filePrefix) {
  if (!imageData || !imageData.startsWith('data:image/')) {
    return imageData ? imageData.trim() : '';
  }

  const matches = imageData.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
  if (!matches) return '';

  const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
  const buffer = Buffer.from(matches[2], 'base64');
  const fileName = `${filePrefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}.${ext}`;
  fs.writeFileSync(join(UPLOADS_DIR, fileName), buffer);

  return `/uploads/${fileName}`;
}

function deleteLocalPhoto(imagePath) {
  if (imagePath && imagePath.startsWith('/uploads/')) {
    const fullPath = join(PUBLIC_DIR, imagePath);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  }
}

function deleteFigureJson(jsonLink) {
  if (jsonLink && jsonLink.startsWith('/figures/')) {
    const fullPath = join(PUBLIC_DIR, jsonLink);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  }
}

// Writes both coverImage (Title Image) and photos (JSON Gallery) separately
function syncFigureJson(figureDoc, oldJsonLink = null) {
  const shortId = figureDoc._id.toString().slice(-4);
  const fileName = `${slugify(figureDoc.name)}-${shortId}.json`;
  const newJsonLink = `/figures/${fileName}`;

  if (oldJsonLink && oldJsonLink !== newJsonLink) {
    deleteFigureJson(oldJsonLink);
  }

  const jsonPayload = {
    id: figureDoc._id.toString(),
    title: figureDoc.name,
    faction: figureDoc.faction || 'Decepticon',
    series: figureDoc.series || figureDoc.era || 'G1',
    altMode: figureDoc.altMode || 'Unknown',
    coverImage: figureDoc.image || '',
    photos: Array.isArray(figureDoc.photos) ? figureDoc.photos : [],
    wikiLink: figureDoc.wikiLink || '',
    jsonLink: newJsonLink
  };

  fs.writeFileSync(
    join(FIGURES_DIR, fileName),
    JSON.stringify(jsonPayload, null, 2)
  );

  return newJsonLink;
}

const seedData = [
  {
    name: "Megatron",
    faction: "Decepticon",
    series: "Generation 1",
    altMode: "Tank / Walther P38",
    image: "https://tfwiki.net/mediawiki/images2/thumb/9/99/Megatronguido.jpg/350px-Megatronguido.jpg",
    photos: [],
    wikiLink: "https://tfwiki.net/wiki/Megatron_(G1)"
  },
  {
    name: "Optimus Prime",
    faction: "Autobot",
    series: "Generation 1",
    altMode: "Freightliner FL86 Cab-over Semi",
    image: "https://tfwiki.net/mediawiki/images2/thumb/7/7c/OptimusPrimeG1.jpg/350px-OptimusPrimeG1.jpg",
    photos: [],
    wikiLink: "https://tfwiki.net/wiki/Optimus_Prime_(G1)"
  },
  {
    name: "Soundwave",
    faction: "Decepticon",
    series: "Generation 1",
    altMode: "Microcassette Recorder",
    image: "https://tfwiki.net/mediawiki/images2/thumb/c/c8/G1_Soundwave_Dreamwave.jpg/350px-G1_Soundwave_Dreamwave.jpg",
    photos: [],
    wikiLink: "https://tfwiki.net/wiki/Soundwave_(G1)"
  },
  {
    name: "Optimus Primal",
    faction: "Maximal",
    series: "Beast Wars",
    altMode: "Silverback Gorilla",
    image: "https://tfwiki.net/mediawiki/images2/thumb/2/2f/OptimusPrimalBW.jpg/350px-OptimusPrimalBW.jpg",
    photos: [],
    wikiLink: "https://tfwiki.net/wiki/Optimus_Primal"
  }
];

app.get('/', (req, res) => {
  res.sendFile(join(PUBLIC_DIR, 'hotel.html'));
});

app.get('/api/items', async function (req, res) {
  const { category, faction } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (faction) filter.faction = faction;

  const records = await collection.find(filter).toArray();

  for (const item of records) {
    const hasPhotosArray = Array.isArray(item.photos);
    if (!item.jsonLink || !fs.existsSync(join(PUBLIC_DIR, item.jsonLink)) || !hasPhotosArray) {
      item.photos = hasPhotosArray ? item.photos : [];
      item.jsonLink = syncFigureJson(item, item.jsonLink);
      await collection.updateOne(
        { _id: item._id },
        { $set: { photos: item.photos, jsonLink: item.jsonLink } }
      );
    }
  }

  res.json(records);
});

app.get('/api/items/:id', async function (req, res) {
  const id = new ObjectId(req.params.id);
  const record = await collection.findOne({ _id: id });
  res.json(record);
});

// CREATE: Saves Title Image (image) and JSON Gallery Photos (photos) independently
app.post('/api/items', async function (req, res) {
  const newItem = { ...req.body };
  const titleSlug = slugify(newItem.name);

  // 1. Save Title / Cover Image
  newItem.image = newItem.image
    ? saveUploadedPhoto(newItem.image, `${titleSlug}-cover`)
    : '';

  // 2. Save JSON Gallery Photos
  const rawPhotos = Array.isArray(newItem.photos) ? newItem.photos : [];
  newItem.photos = rawPhotos
    .map(p => saveUploadedPhoto(p, `${titleSlug}-gallery`))
    .filter(Boolean);

  const result = await collection.insertOne(newItem);
  const savedDoc = { ...newItem, _id: result.insertedId };
  const jsonLink = syncFigureJson(savedDoc);

  await collection.updateOne({ _id: result.insertedId }, { $set: { jsonLink } });
  res.status(201).json({ ...result, jsonLink, image: newItem.image, photos: newItem.photos });
});

app.post('/api/dev/seed', async function (req, res) {
  const docsToInsert = seedData.map(item => ({ ...item }));
  const result = await collection.insertMany(docsToInsert);

  const insertedRecords = await collection.find({
    _id: { $in: Object.values(result.insertedIds) }
  }).toArray();

  for (const item of insertedRecords) {
    const jsonLink = syncFigureJson(item);
    await collection.updateOne({ _id: item._id }, { $set: { jsonLink } });
  }

  res.json(result);
});

app.delete('/api/dev/clear', async function (req, res) {
  const result = await collection.deleteMany({});
  res.json(result);
});

// UPDATE: Updates Title Image and JSON Gallery Photos independently
app.patch('/api/items/:id', async function (req, res) {
  const id = new ObjectId(req.params.id);
  const existing = await collection.findOne({ _id: id });

  if (!existing) {
    return res.status(404).json({ error: 'Figure not found' });
  }

  const {
    removeCoverImage,
    newCoverImage,
    newPhotos,
    deletePhotoUrl,
    ...changes
  } = req.body;

  const updatedTitle = changes.name || existing.name;
  const titleSlug = slugify(updatedTitle);

  // 1. Handle Title / Cover Image updates (does NOT touch photos[])
  if (removeCoverImage) {
    deleteLocalPhoto(existing.image);
    changes.image = '';
  } else if (newCoverImage) {
    deleteLocalPhoto(existing.image);
    changes.image = saveUploadedPhoto(newCoverImage, `${titleSlug}-cover`);
  }

  // 2. Handle JSON Gallery Photos updates (does NOT touch image)
  let currentPhotos = Array.isArray(existing.photos) ? [...existing.photos] : [];

  if (deletePhotoUrl) {
    deleteLocalPhoto(deletePhotoUrl);
    currentPhotos = currentPhotos.filter(p => p !== deletePhotoUrl);
  }

  if (Array.isArray(newPhotos) && newPhotos.length > 0) {
    const savedNew = newPhotos
      .map(p => saveUploadedPhoto(p, `${titleSlug}-gallery`))
      .filter(Boolean);
    currentPhotos.push(...savedNew);
  }

  changes.photos = currentPhotos;

  const mergedDoc = { ...existing, ...changes };
  const jsonLink = syncFigureJson(mergedDoc, existing.jsonLink);
  changes.jsonLink = jsonLink;

  const result = await collection.updateOne({ _id: id }, { $set: changes });
  res.json({
    ...result,
    jsonLink,
    image: mergedDoc.image,
    photos: currentPhotos
  });
});

// DELETE: Removes Title Image, all JSON Gallery Photos, the .json file, and MongoDB doc
app.delete('/api/items/:id', async function (req, res) {
  const id = new ObjectId(req.params.id);
  const existing = await collection.findOne({ _id: id });

  if (existing) {
    deleteFigureJson(existing.jsonLink);
    deleteLocalPhoto(existing.image);
    if (Array.isArray(existing.photos)) {
      existing.photos.forEach(p => deleteLocalPhoto(p));
    }
  }

  const result = await collection.deleteOne({ _id: id });
  res.json(result);
});

app.listen(5500, () => {
  console.log('Server is running on http://localhost:5500');
});