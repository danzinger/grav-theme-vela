// Grav 2 Admin visual palette picker for Vela.
const TAG = window.__GRAV_FIELD_TAG || 'vela-palette-field';

class VelaPaletteField extends HTMLElement {
    set field(data) {
        this._field = data || {};
        this.render();
    }
    get field() {
        return this._field;
    }
    get value() {
        return this._value || '';
    }
    set value(v) {
        this._value = v || 'dawn';
        this.sync();
    }
    connectedCallback() {
        this.render();
    }
    readSwatches() {
        if (this._field?.swatches && typeof this._field.swatches === 'object') {
            return this._field.swatches;
        }
        if (this._field?.content) {
            try {
                return JSON.parse(this._field.content);
            } catch {
                return {};
            }
        }
        return {};
    }
    render() {
        if (!this._field) return;
        const swatches = this.readSwatches();
        const entries = Object.entries(swatches);
        this.innerHTML = '';
        if (!entries.length) {
            const sel = document.createElement('select');
            for (const [k, label] of Object.entries(this._field.options || {})) {
                const opt = document.createElement('option');
                opt.value = k;
                opt.textContent = label;
                sel.append(opt);
            }
            sel.value = this._value || 'dawn';
            sel.addEventListener('change', () => {
                this._value = sel.value;
                this.dispatchEvent(new CustomEvent('change', { detail: sel.value, bubbles: true }));
            });
            this.append(sel);
            return;
        }
        const grid = document.createElement('div');
        grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:8px';
        for (const [key, s] of entries) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.dataset.val = key;
            btn.style.cssText = `display:block;width:100%;padding:0;text-align:left;cursor:pointer;border-radius:6px;overflow:hidden;border:2px solid #d0d5dd;background:${s.bg};color:${s.ink}`;
            btn.innerHTML = `<span style="display:flex;align-items:center;justify-content:space-between;padding:10px 10px 6px"><span style="font:600 20px/1 system-ui,sans-serif">Aa</span><span style="display:flex;flex-direction:column;gap:4px"><i style="display:block;width:11px;height:11px;border-radius:50%;background:${s.a1};box-shadow:0 0 0 1px rgba(255,255,255,.25)"></i><i style="display:block;width:11px;height:11px;border-radius:50%;background:${s.a2};box-shadow:0 0 0 1px rgba(255,255,255,.25)"></i></span></span><span style="display:block;padding:2px 10px 8px;font:600 12px/1.2 system-ui,sans-serif">${s.name}</span>`;
            btn.addEventListener('click', () => {
                this._value = key;
                this.sync();
                this.dispatchEvent(new CustomEvent('change', { detail: key, bubbles: true }));
            });
            grid.append(btn);
        }
        this.append(grid);
        this.sync();
        requestAnimationFrame(() => this.watch());
    }
    // The field right below holds the own colour: its card shows it at once, and picking one selects the card
    watch() {
        this._observer?.disconnect();
        let box = this;
        while (box && !box.nextElementSibling) box = box.parentElement;
        const field = box?.nextElementSibling;
        if (!field) return;
        let last = '';
        const live = () => {
            const own = this.querySelector('button[data-val="own"]');
            const text = [...field.querySelectorAll('input')].map((i) => i.value).join(' ') + ' ' + field.textContent;
            const hex = /#[0-9a-f]{6}/i.exec(text)?.[0].toLowerCase();
            if (!own || !hex) return;
            const n = parseInt(hex.slice(1), 16), light = 0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255) > 140, dots = own.querySelectorAll('i');
            own.style.background = hex;
            own.style.color = light ? '#14181a' : '#ffffff';
            dots[0].style.background = `color-mix(in oklab, ${hex} 55%, #000)`;
            dots[1].style.background = `color-mix(in oklab, ${hex} 45%, #fff)`;
            if (last && last !== hex && this._touched && this._value !== 'own') {
                this._value = 'own';
                this.sync();
                this.dispatchEvent(new CustomEvent('change', { detail: 'own', bubbles: true }));
            }
            last = hex;
        };
        field.addEventListener('input', live);
        for (const name of ['pointerdown', 'keydown']) field.addEventListener(name, () => { this._touched = true; }, true);
        this._observer = new MutationObserver(live);
        this._observer.observe(field, { attributes: true, childList: true, characterData: true, subtree: true });
        live();
    }
    disconnectedCallback() {
        this._observer?.disconnect();
    }
    sync() {
        this.querySelectorAll('button[data-val]').forEach((btn) => {
            const active = btn.dataset.val === this._value;
            btn.style.borderColor = active ? '#2271b1' : '#d0d5dd';
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }
}
if (!customElements.get(TAG)) {
    customElements.define(TAG, VelaPaletteField);
}
export default VelaPaletteField;
