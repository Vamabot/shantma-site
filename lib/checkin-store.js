import { get, put } from '@vercel/blob';

// The log is one small JSON file in a private Vercel Blob store.
// Connecting a Blob store to the project adds its credentials by itself.
const PATHNAME = 'checkin/log.json';

function requireStore() {
  // Older stores add BLOB_READ_WRITE_TOKEN; newer ones add BLOB_STORE_ID.
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    const err = new Error('No Blob store is connected to this project.');
    err.code = 'not_configured';
    throw err;
  }
}

export const blobStore = {
  async read() {
    requireStore();
    // useCache: false reads the newest copy, not a cached one.
    const result = await get(PATHNAME, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200) return [];
    const text = await new Response(result.stream).text();
    try {
      const data = JSON.parse(text);
      return Array.isArray(data.entries) ? data.entries : [];
    } catch {
      return [];
    }
  },

  async write(entries) {
    requireStore();
    await put(PATHNAME, JSON.stringify({ entries }, null, 2), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  },
};
