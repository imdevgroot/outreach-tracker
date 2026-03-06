import { NextResponse } from 'next/server';
import fs from 'fs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DATA_FILE = '/tmp/outreach.json';

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]', 'utf8');
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

export async function GET() {
  try {
    const data = readData();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const data = readData();
    const record = {
      id: Date.now().toString(),
      businessName: body.businessName || '',
      contactType: body.contactType || 'SMS',
      contact: body.contact || '',
      demoUrl: body.demoUrl || '',
      message: body.message || '',
      status: body.status || 'Sent',
      notes: body.notes || '',
      dateSent: new Date().toISOString(),
      revenue: body.revenue || 0,
      archived: false,
    };
    data.unshift(record);
    writeData(data);
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const body = await req.json();
    const data = readData();
    const idx = data.findIndex((r) => r.id === body.id);
    if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    data[idx] = { ...data[idx], ...body };
    writeData(data);
    return NextResponse.json(data[idx]);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
