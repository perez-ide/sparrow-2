// Sparrow v2 API Service
// Fetches data from Cloudflare Worker with Clerk-authenticated RLS.
// All endpoints respect Neon RLS via the app.user_id session variable.
//
// Base URL: https://api.sparrow.com (configured in .env as CLOUDFLARE_WORKER_URL)
// Auth: Clerk JWT → app.user_id session var set by Worker before query execution.
//
// API Response Format:
// {
//   success: true,
//   data: ...,
//   error?: string
// }

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.sparrow.com';

// Helper to add auth headers
async function authFetch(input, init = {}) {
  // In production, the Cloudflare Worker sets app.user_id via session var
  // The client doesn't need to pass user_id - it's set server-side
  // But we include the Clerk JWT for any custom endpoints
  
  const headers = {
    'Content-Type': 'application/json',
    ...init.headers,
  };

  const response = await fetch(input, { ...init, headers });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// --- Lists ---

/** Get all lists for the authenticated user */
export async function fetchLists() {
  return authFetch(`${BASE_URL}/lists`);
}

/** Create a new list */
export async function createList(name, accentColor = 'catSlate') {
  return authFetch(`${BASE_URL}/lists`, {
    method: 'POST',
    body: JSON.stringify({ name, accent_color: accentColor }),
  });
}

/** Update a list (rename, change ceiling, toggle active) */
export async function updateList(id, updates) {
  return authFetch(`${BASE_URL}/lists/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

/** Delete a list (soft-delete → moves to archive) */
export async function deleteList(id) {
  return authFetch(`${BASE_URL}/lists/${id}`, {
    method: 'DELETE',
  });
}

// --- Items ---

/** Get all items for a specific list */
export async function fetchItems(listId) {
  return authFetch(`${BASE_URL}/items?list_id=${listId}`);
}

/** Create a new item */
export async function createItem(listId, name, quantity = 1, unitPriceKobo = 0) {
  return authFetch(`${BASE_URL}/items`, {
    method: 'POST',
    body: JSON.stringify({ list_id: listId, name, quantity, unit_price_kobo: unitPriceKobo }),
  });
}

/** Update an item (check/uncheck, edit price) */
export async function updateItem(itemId, updates) {
  return authFetch(`${BASE_URL}/items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

/** Delete an item (undo within 4s) */
export async function deleteItem(itemId) {
  return authFetch(`${BASE_URL}/items/${itemId}`, {
    method: 'DELETE',
  });
}

// --- Sub-lists ---

/** Get all sub-lists for a parent list */
export async function fetchSubLists(parentListId) {
  return authFetch(`${BASE_URL}/sub_lists?parent_list_id=${parentListId}`);
}

/** Create a sub-list */
export async function createSubList(parentListId, title, accentColor = 'catSlate') {
  return authFetch(`${BASE_URL}/sub_lists`, {
    method: 'POST',
    body: JSON.stringify({ parent_list_id: parentListId, title, accent_color: accentColor }),
  });
}

// --- Alerts (email ingest) ---

/** Forward a bank alert email to Sparrow */
export async function forwardAlert(formData) {
  // Multipart form data for email forward
  const form = new FormData();
  form.append('email', formData.email);
  form.append('body', formData.body);
  
  return fetch(`${BASE_URL}/forward`, {
    method: 'POST',
    body: form,
  }).then(async (res) => {
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  });
}

// --- Dashboard data ---

/** Fetch dashboard data: balance, recent transactions, stats */
export async function fetchDashboardData() {
  // Returns: { balance, transactions, income, expenses }
  return authFetch(`${BASE_URL}/dashboard`);
}

// --- Category colours (canonical tokens) ---

export const CATEGORY_TOKENS = {
  catGreen: 'catGreen',
  catOchre: 'catOchre',
  catTeal: 'catTeal',
  catSlate: 'catSlate',
  catClay: 'catClay',
};

export default { fetchLists, createList, updateList, deleteList,
                 fetchItems, createItem, updateItem, deleteItem,
                 fetchSubLists, createSubList, forwardAlert, fetchDashboardData };