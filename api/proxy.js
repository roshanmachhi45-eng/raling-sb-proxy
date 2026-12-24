const https = require('https');

module.exports = function handler(req, res) {
  const sbHost = ['cbxrayxcjrgbrbmrfffhq', 'supabase', 'co'].join('.');

  const headers = { ...req.headers, host: sbHost };
  delete headers['connection'];
  delete headers['content-length'];
  Object.keys(headers).forEach((k) => {
    const lower = k.toLowerCase();
    if (lower.startsWith('x-vercel') || lower.startsWith('x-forwarded') || lower.startsWith('cf-')) {
      delete headers[k];
    }
  });

  const options = {
    hostname: sbHost,
    port: 443,
    path: req.url,
    method: req.method,
    headers,
  };

  const proxyReq = https.request(options, (proxyRes) => {
    const outHeaders = { ...proxyRes.headers };
    delete outHeaders['transfer-encoding'];

    if (outHeaders.location && outHeaders.location.includes(sbHost)) {
      outHeaders.location = outHeaders.location.replace(
        `https://${sbHost}`,
        'https://' + sbHost.replace('cbxrayxcjrgrbmrfffhq.supabase.co', 'raling-sb-proxy.vercel.app')
      );
    }

    res.writeHead(proxyRes.statusCode || 200, outHeaders);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err.message, host: sbHost, path: req.url }));
  });

  req.pipe(proxyReq);
};
