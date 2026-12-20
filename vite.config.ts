import path from 'path';
import { defineConfig } from '@lark-apaas/coding-preset-vite-react';
import type { Plugin } from 'vite';

// Hosts used by the platform-injected monitoring scripts that the Vite preset
// adds to every entry HTML (Slardar / Tea / performance collection).
const PLATFORM_ANALYTICS_HOSTS = [
  'lf3-short.ibytedapm.com',
  'sf3-scmcdn-cn.feishucdn.com',
  'lf3-cdn-tos.bytescm.com',
];

const PLATFORM_TELEMETRY_MARKERS = ['KSlardarWeb', '__slardarErrBuf'];

/**
 * Drop Feishu / ByteDance monitoring scripts that the preset injects into the
 * entry HTML at startup. Works for both the dev server and the production build
 * (the hook has enforce: 'post', so it runs after the preset's own injectors).
 */
function stripExternalPlatformTags(): Plugin {
  return {
    name: 'golden-stalk-strip-external-platform-tags',
    enforce: 'post' as const,
    transformIndexHtml(html: string) {
      let out = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (tag: string) => {
        if (PLATFORM_ANALYTICS_HOSTS.some((host) => tag.includes(host))) return '';
        if (PLATFORM_TELEMETRY_MARKERS.some((marker) => tag.includes(marker))) return '';
        return tag;
      });

      // Defensive fallback: never ship an external script / stylesheet tag.
      out = out
        .replace(/<script\b[^>]*\bsrc=["']https?:\/\/[^"']+["'][^>]*>\s*<\/script>/gi, '')
        .replace(/<link\b[^>]*\bhref=["']https?:\/\/[^"']+["'][^>]*>/gi, '');

      return out;
    },
  };
}

/**
 * Turn the platform-rendered entry HTML (Handlebars placeholders, inline
 * window.__platform__ bootstrap, "妙搭" default title) into a plain static HTML
 * document suitable for Vercel's static hosting.
 */
function staticVercelIndexHtml(): Plugin {
  return {
    name: 'golden-stalk-static-vercel-index-html',
    enforce: 'post' as const,
    transformIndexHtml(html: string) {
      let out = html;

      // Blocks that read {{appId}} / {{csrfToken}} / {{{__platform__}}} only work
      // when the Miaoda server renders the template. Remove them for static hosting.
      out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (tag: string) =>
        tag.includes('{{') ? '' : tag,
      );

      // Drop platform-generated meta / icon links that still contain placeholders.
      out = out.replace(/<(?:meta|link)\b[^>]*\{\{[^>]*>/gi, '');

      out = out.replace(
        /<title>[^<]*<\/title>/i,
        '<title>Golden Stalk — The Art of Straw</title>',
      );
      out = out.replace(/<html\s+lang=["']zh["']/i, '<html lang="en"');

      if (!/rel=["'](?:icon|shortcut icon)["']/i.test(out)) {
        out = out.replace('</head>', '    <link rel="icon" href="/favicon.svg">\n  </head>');
      }
      if (!/name=["']description["']/i.test(out)) {
        out = out.replace(
          '</head>',
          '    <meta name="description" content="Golden Stalk is an independent atelier devoted to the art of Chinese straw marquetry (mai gan hua) — collectible artworks, crafted by hand in Kaifeng, Henan.">\n  </head>',
        );
      }

      const leftover = out.match(/\{\{[^\n]{0,80}/);
      if (leftover) {
        throw new Error(
          'golden-stalk-static-vercel-index-html: unreplaced platform placeholder remains in index.html: ' +
            leftover[0],
        );
      }

      return out;
    },
  };
}

export default defineConfig({
  plugins: [stripExternalPlatformTags(), staticVercelIndexHtml()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'client/src'),
    },
  },
  build: {
    // The platform preset defaults to hidden sourcemaps for production builds;
    // they are not needed (and should not be published) on Vercel.
    sourcemap: false,
  },
});
