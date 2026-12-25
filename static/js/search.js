/**
 * Search page: questions, answers, Beddome's exposition and Bible references
 */
(function () {
    'use strict';

    const PAGE = 30;
    const input = document.getElementById('search-input');
    const form = document.getElementById('search-form');
    const status = document.getElementById('search-status');
    const list = document.getElementById('search-results');
    const more = document.getElementById('search-more');
    const root = list.dataset.root;

    let index = null;
    let results = [];
    let words = [];
    let shown = 0;

    // Letter by letter, so that positions match those of the original text
    function normalize(text) {
        return Array.from(text || '', function (c) {
            return c.normalize('NFD')[0].toLowerCase();
        }).join('');
    }

    function highlight(element, text) {
        const chars = Array.from(text || '');
        const plain = normalize(text);
        const marked = new Array(chars.length).fill(false);
        words.forEach(function (word) {
            let at = plain.indexOf(word);
            while (at !== -1) {
                marked.fill(true, at, at + word.length);
                at = plain.indexOf(word, at + word.length);
            }
        });
        let i = 0;
        while (i < chars.length) {
            let j = i;
            while (j < chars.length && marked[j] === marked[i]) j++;
            const piece = chars.slice(i, j).join('');
            if (marked[i]) {
                const mark = document.createElement('mark');
                mark.textContent = piece;
                element.append(mark);
            } else {
                element.append(piece);
            }
            i = j;
        }
    }

    function render() {
        results.slice(shown, shown + PAGE).forEach(function (entry) {
            const item = document.createElement('li');
            const link = document.createElement('a');
            const number = document.createElement('b');
            const body = document.createElement('span');
            const title = document.createElement('strong');
            const detail = document.createElement('span');

            link.href = root + entry.url;
            number.textContent = entry.number;
            highlight(title, entry.question);
            let text = entry.answer;
            if (entry.verse) text += ' «' + entry.verse + '»';
            if (entry.reference) text += ' ' + entry.reference;
            highlight(detail, text);

            body.append(title, detail);
            link.append(number, body);
            item.append(link);
            list.append(item);
        });
        shown += PAGE;
        more.hidden = shown >= results.length;
    }

    function search() {
        const query = input.value.trim();
        history.replaceState(null, '', query ? '?q=' + encodeURIComponent(query) : location.pathname);
        list.textContent = '';
        more.hidden = true;
        shown = 0;
        if (!index) return;

        const plain = normalize(query);
        if (/^\d+$/.test(plain)) {
            words = [];
            results = index.filter(function (e) {
                return e.type === 'question' && String(e.number) === plain;
            });
        } else if (plain.length < 2) {
            status.textContent = '';
            return;
        } else if (/\d/.test(plain)) {
            // A Bible reference: "Romanos 8" must not find "Romanos 80"
            words = [plain];
            results = index.filter(function (e) {
                const at = e.ref.indexOf(plain);
                return at === 0 && !/\d/.test(e.ref[plain.length] || '');
            });
        } else {
            words = plain.split(/\s+/);
            results = index.filter(function (e) {
                return words.every(function (w) {
                    return e.text.includes(w);
                });
            });
        }
        // The catechism's own questions go first
        results.sort(function (a, b) {
            return (a.type === 'beddome') - (b.type === 'beddome');
        });
        status.textContent =
            results.length === 0
                ? 'Sin resultados. Pruebe con otra palabra.'
                : results.length + (results.length === 1 ? ' resultado' : ' resultados');
        render();
    }

    let timer;
    input.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(search, 180);
    });
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearTimeout(timer);
        search();
    });
    more.addEventListener('click', render);

    input.value = new URLSearchParams(location.search).get('q') || '';
    status.textContent = input.value ? 'Buscando…' : '';

    fetch(root + 'data/search-index.json')
        .then(function (response) {
            if (!response.ok) throw new Error(response.status);
            return response.json();
        })
        .then(function (data) {
            data.forEach(function (e) {
                e.ref = normalize(e.reference);
                e.text = normalize([e.question, e.answer, e.verse, e.reference].join(' '));
            });
            index = data;
            search();
        })
        .catch(function () {
            status.textContent = 'No se pudo cargar el buscador. Recargue la página.';
        });
})();
