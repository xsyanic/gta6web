'use strict';

// Wrap the contents of a scrollable pane so both the text and the viewport can be measured.
customElements.define('scroll-fade-content', class extends HTMLElement {
  #viewport;
  #update = () => {
    const pane = this.#viewport;
    const limit = Math.max(0, pane.scrollHeight - pane.clientHeight);
    pane.toggleAttribute('data-scrollable', limit > 0);
    const above = Math.min(limit, Math.max(0, pane.scrollTop));
    const below = limit - above;
    // scrollTop can be fractional even though the two heights are rounded.
    pane.style.setProperty('--content-above', (above < 1 ? 0 : above) + 'px');
    pane.style.setProperty('--content-below', (below < 1 ? 0 : below) + 'px');
  };
  #resize = new ResizeObserver(this.#update);

  connectedCallback() {
    this.#viewport = this.parentElement;
    this.#viewport.addEventListener('scroll', this.#update, {passive:true});
    this.#resize.observe(this);
    this.#resize.observe(this.#viewport);
    this.#update();
  }

  disconnectedCallback() {
    this.#viewport.removeEventListener('scroll', this.#update);
    this.#resize.disconnect();
  }
});
