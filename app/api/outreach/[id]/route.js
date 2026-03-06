import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = '/tmp/outreach.json';

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function PATCH(req, { params }) {
  const { id } = await params;
  const body = await req.json();
  const data = readData();
  const idx = data.findIndex((r) => r.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  data[idx] = { ...data[idx], ...body };
  writeData(data);
  return NextResponse.json(data[idx]);
}

export async function DELETE(req, { params }) {
  const { id } = await params;
  const data = readData();
  const filtered = data.filter((r) => r.id !== id);
  writeData(filtered);
  return NextResponse.json({ success: true });
}
