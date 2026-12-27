export function notFound(_req, res) {
  res.status(404).json({ error: 'Not found' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Image is too large.' });
  }

  const status = Number(err?.status ?? err?.statusCode) || 500;
  console.error(`[error] ${status}:`, err?.message);

  let message = 'Something went wrong while looking at the image.';
  if (status === 429) message = 'The vision service is busy. Please try again in a moment.';
  else if (status === 401) message = 'The server API key is invalid.';
  else if (status < 500 && err?.message) message = err.message;

  res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
}
