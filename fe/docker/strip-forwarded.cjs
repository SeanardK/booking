if (process.env.TRUST_PROXY_HEADERS !== 'true') {
  const http = require('node:http');
  const emit = http.Server.prototype.emit;
  http.Server.prototype.emit = function (event, request, ...rest) {
    if (event === 'request' && request && request.headers) {
      delete request.headers['x-forwarded-for'];
    }
    return emit.call(this, event, request, ...rest);
  };
}
