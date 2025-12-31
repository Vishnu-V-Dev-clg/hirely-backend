// server.js
import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(cors());

// Supabase client (use service role key)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Root route
app.get('/', (req, res) => res.send('Server is Live!'));

// Get all jobs
app.get('/test-db', async (req, res) => {
  try {
    const { data, error } = await supabase.from('jobs').select('*');
    if (error) {
      console.error("Supabase fetch error:", error);
      return res.status(500).json(error);
    }
    res.json(data);
  } catch (err) {
    console.error("Unexpected error:", err);
    res.status(500).json({ message: "Unexpected error", err });
  }
});

// Get job by ID
app.get('/jobs/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { data, error } = await supabase.from('jobs').select('*').eq('id', id).single();
    if (error) {
      console.error("Supabase fetch error:", error);
      return res.status(500).json(error);
    }
    res.json(data);
  } catch (err) {
    console.error("Unexpected error:", err);
    res.status(500).json({ message: "Unexpected error", err });
  }
});

// Add new job
app.post('/jobs', async (req, res) => {
  console.log("📥 Request body:", req.body);

  const { title, description, contact } = req.body;

  if (!title || !description || !contact) {
    console.log("❌ Missing fields");
    return res.status(400).json({ message: "Missing fields" });
  }

  const { data, error } = await supabase
    .from('jobs')
    .insert([{ title, description, contact }])
    .select();

  if (error) {
    console.error("❌ Supabase insert error:", error);
    return res.status(500).json(error);
  }

  console.log("✅ Job inserted:", data);
  res.status(201).json(data);
});


// Update job
app.put('/jobs/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, contact } = req.body;

  if (!title || !description || !contact) {
    return res.status(400).json({ message: "Missing fields" });
  }

  try {
    const { data, error } = await supabase
      .from('jobs')
      .update({ title, description, contact })
      .eq('id', id)
      .select();

    if (error) {
      console.error("Supabase update error:", error);
      return res.status(500).json(error);
    }

    res.json(data);
  } catch (err) {
    console.error("Unexpected error:", err);
    res.status(500).json({ message: "Unexpected error", err });
  }
});

// Delete job
app.delete('/jobs/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { data, error } = await supabase.from('jobs').delete().eq('id', id);
    if (error) {
      console.error("Supabase delete error:", error);
      return res.status(500).json(error);
    }
    res.json({ message: 'Job deleted', data });
  } catch (err) {
    console.error("Unexpected error:", err);
    res.status(500).json({ message: "Unexpected error", err });
  }
});

// Start server
app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
