export function onRequestGet() {
  return new Response('google-site-verification: google686fa5d1633649b9.html', {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300'
    }
  });
}
