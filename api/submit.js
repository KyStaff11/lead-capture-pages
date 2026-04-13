export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, company, source } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }

  const token    = process.env.NOTION_TOKEN;
  const database = process.env.NOTION_DATABASE_ID;

  if (!token || !database) {
    console.error('Missing NOTION_TOKEN or NOTION_DATABASE_ID env vars');
    return res.status(500).json({ error: 'Server misconfiguration.' });
  }

  const response = await fetch('https://api.notion.com/v1/pages', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Notion-Version': '2022-06-28',
    },
    body: JSON.stringify({
      parent: { database_id: database },
      properties: {
        Name: {
          title: [{ text: { content: name } }],
        },
        Email: {
          email: email,
        },
        Company: {
          rich_text: [{ text: { content: company || '' } }],
        },
        Source: {
          rich_text: [{ text: { content: source || 'direct' } }],
        },
        'Submitted At': {
          date: { start: new Date().toISOString() },
        },
        Status: {
          select: { name: 'New' },
        },
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    console.error('Notion API error:', err);
    return res.status(500).json({ error: 'Failed to save lead.' });
  }

  return res.status(200).json({ ok: true });
}
