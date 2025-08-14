import { updateConfig } from '@/lib/config';

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { key, value } = req.body;

    if (typeof key !== 'string') {
      return res.status(400).json({ error: 'Invalid key' });
    }

    try {
      updateConfig(key, value);
      return res.status(200).json({ success: true });
    } catch {
      return res.status(500).json({ error: 'Failed to update config' });
    }
  }

  res.status(405).json({ error: 'Method not allowed' });
}
