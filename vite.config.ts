import { defineConfig, type Plugin } from 'vite';

const metrika = 'https://mc.yandex.ru https://mc.yandex.com';
const policy = [
  "default-src 'none'",
  "script-src 'self' " + metrika + ' https://yastatic.net',
  "style-src 'self'",
  "img-src 'self' data: " + metrika,
  "font-src 'self'",
  "connect-src " + metrika + ' https://yastatic.net',
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-src 'none'",
  "worker-src 'none'",
  "manifest-src 'self'"
].join('; ');

const securityPolicy: Plugin = {
  name: 'production-content-security-policy',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      return html.replace(/<head>/i, '<head><meta http-equiv="Content-Security-Policy" content="' + policy + '">');
    }
  }
};
export default defineConfig({ base: './', plugins: [securityPolicy] });
