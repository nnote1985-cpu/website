interface PixelState {
  site: string;
  url: string;
  initialized: string[];
  viewed: string[];
  content: string[];
}

declare global {
  interface Window {
    asakanPixel?: PixelState;
  }
}

// One visit per pathname + query, independent of hydration order and hash scrolling.
export function trackVisit(projectId?: string, content?: { content_name: string; value: number }) {
  const state = window.asakanPixel;
  if (!state || typeof window.fbq !== 'function') return;
  const id = projectId?.trim() || state.site;
  const url = location.pathname + location.search;
  if (state.url !== url) {
    state.url = url;
    state.viewed = [];
    state.content = [];
  }
  if (!state.initialized.includes(id)) {
    state.initialized.push(id);
    window.fbq('init', id);
  }
  if (!state.viewed.includes(id)) {
    state.viewed.push(id);
    window.fbq('trackSingle', id, 'PageView');
  }
  if (content && !state.content.includes(id)) {
    state.content.push(id);
    window.fbq('trackSingle', id, 'ViewContent', {
      ...content, content_type: 'product', currency: 'THB',
    });
  }
}
