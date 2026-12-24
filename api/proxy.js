export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  const sbHost = ['cbxrayxcjrgrbmrfffhq', 'supabase', 'co'].join('.');
  const url = new URL(req.url);
  const path = url.searchParams.get('path') || '/';
  url.searchParams.delete('path');

  const query = url.searchParams.toString();
  const targetUrl = `https://${sbHost}${path}${query ? '?' + query : ''}`;

  const headers = new Headers(req.headers);
  headers.delete('host');
  headers.delete('x-forwarded-host');
  headers.delete('x-forwarded-for');
  headers.delete('x-vercel-id');

  const res = await fetch(targetUrl, {
    method: req.method,
    headers,
    body: req.method !== 'GET' && req.method !== 'HEAD' ? req.body : undefined,
    redirect: 'manual',
  });

  const resHeaders = new Headers(res.headers);
  const loc = resHeaders.get('location');
  if (loc && loc.includes(sbHost)) {
    resHeaders.set(
      'location',
      loc.replace(`https://${sbHost}`, 'https://ralinggame.com' + '/sb')
    );
  }

  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: resHeaders,
  });
}
