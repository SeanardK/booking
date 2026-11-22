const http = require('node:http');

if (process.env.TRUST_PROXY_HEADERS !== 'true') {
  const emit = http.Server.prototype.emit;
  http.Server.prototype.emit = function (event, request, ...rest) {
    if (event === 'request' && request && request.headers) {
      delete request.headers['x-forwarded-for'];
    }
    return emit.call(this, event, request, ...rest);
  };
}

const writeHead = http.ServerResponse.prototype.writeHead;
http.ServerResponse.prototype.writeHead = function (...args) {
  this.removeHeader('x-middleware-rewrite');
  return writeHead.apply(this, args);
};
