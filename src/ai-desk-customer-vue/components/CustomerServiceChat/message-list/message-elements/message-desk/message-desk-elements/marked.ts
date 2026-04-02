import {Marked} from 'marked';
import Log from '../../../../../../utils/logger';

export const marked = new Marked(
  {mangle: false, headerIds: false, breaks: true, gfm: false, smartLists: true,},
  {
    renderer: {
      image(this: any, href: string | null, title: string | null, text: string) {
        const safeHref = encodeURIComponent(href || '');
        return `<div
          class="image-container"
          onclick="onMarkdownImageClicked('${safeHref}')"
          style="cursor:pointer;" >
            <img src="${href}" alt="${text}" onload="onMarkdownMediaLoad()" style="max-width: 100%; height: auto; max-height: 300px; object-fit: contain; margin: 8px 0;"/>
          </div>
        `;
      },
      paragraph(text: string) {
        if (text.startsWith('<video')) {
          const videoSrc = extractVideoSrc(text) || '';
          if (videoSrc) {
            return `<div class="message-video">
              <div class="message-video-box">
                <video class="message-img video-web" src="${videoSrc}" onloadeddata="onMarkdownMediaLoad()" preload="auto" controls/>
              </div>
            </div>`;
          }
        }
        // 在段落中用 p 包裹，避免 \n\n 无法换行
        return `<p>${text}</p>`;
      },
      link(this: any, href: string | null, title: string | null, text: string) {
        if (href) {
          // 匹配以 http:// 或 https:// 开头，所有 URL 主体字符，遇到第一个非主体字符（如中文括号、空格、表情符号等）时停止
          let ret = href.replace(/&amp;/g, '&').replace(/https?:\/\/[\w\-./?=&:#]+(?=[^\w\-./?=&:#]|$)/g, (matchedUrl) => {
            let isURLInText = false;
            if (matchedUrl !== href) {
              // 如果 text 里包含 url，我们就用 matchedUrl 作为 a 标签的值；否则用 text 作为值
              isURLInText = true;
            }
            return `<a target="_blank" rel="noreferrer noopenner" class="message-marked_link" href="${matchedUrl || ''}" title="${title || ''}">${isURLInText ? matchedUrl : text}</a>`;
          });
          if (ret === href) {
            Log.w(`Unable to extract url, href:${href}`);
          }
          return ret;
        }
        return text;
      },
    },
  },
);

const extractVideoSrc = (text: string) => {
  const videoSrcRegex = /<video[^>]*src=["']([^"']*)["'][^>]*>/gi;
  const result = videoSrcRegex.exec(text);
  return result ? result[1] : null;
}

export const parseMarkdown = (text: string) => {
  // 不要手动替换，如把 \n\n 替换成 p 或者 <br/>，否则可能会导致Markdown结构被破坏，进而导致 bad case
  let ret = marked.parse(text);
  return typeof ret === 'string' ? ret : '';
};
