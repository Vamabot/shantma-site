import { denyUnlessAuthorized } from '../lib/checkin-auth.js';
import { handleLogRequest } from '../lib/checkin-log.js';
import { blobStore } from '../lib/checkin-store.js';

// GET    /api/checkin-log          list entries, newest first
// POST   /api/checkin-log          add an entry for now
// DELETE /api/checkin-log?id=...   remove one entry
//
// middleware.js already checks the password for this path; it is checked
// again here so the log never depends on the middleware alone.
async function handle(request) {
  const denied = await denyUnlessAuthorized(request);
  return denied || handleLogRequest(request, blobStore);
}

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
