module.exports = async function handler(req, res) {
  const sbHost = ['cbxrayxcjrgrbmrfffhq', 'supabase', 'co'].join('.');
  const targetUrl = `https://${sbHost}${req.url}`;

  const headers = {};
  for (const [key, value] of Object.entries(req.headers)) {
    const k = key.toLowerCase();
    if (
      k === 'host' ||
      k === 'connection' ||
      k === 'content-length' ||
      k.startsWith('x-vercel') ||
      k.startsWith('x-forwarded') ||
      k.startsWith('cf-')
    ) {
      continue;
    }
    headers[key] = value;
  }

  let body;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    body = Buffer.concat(chunks);
  }

  const upstream = await fetch(targetUrl, {
    method: req.method,
    headers,
    body,
    redirect: 'manual',
  });

  res.statusCode = upstream.status;
  upstream.headers.forEach((value, key) => {
    const k = key.toLowerCase();
    if (k === 'content-encoding' || k === 'transfer-encoding') return;
    if (k === 'location' && value.includes(sbHost)) {
      res.setHeader(
        key,
        value.replace(`https://${sbHost}`, 'https://ralinggame.com' + '/sb')
      );
    } else {
      res.setHeader(key, value);
    }
  });

  const arrayBuffer = await upstream.arrayBuffer();
  res.end(Buffer.from(arrayBuffer));
};
