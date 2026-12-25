/**
 * Home page: filter the index of questions while typing
 */
(function () {
    'use strict';

    const input = document.getElementById('filtro');
    const details = document.getElementById('indice-completo');
    const status = document.getElementById('filtro-estado');
    const groups = Array.from(details.querySelectorAll('.index-group'));

    function normalize(text) {
        return text
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    }

    const rows = Array.from(details.querySelectorAll('.rows li')).map(function (li) {
        const number = li.querySelector('.row-number').textContent;
        return { li: li, number: number, text: normalize(li.textContent) };
    });

    function filter() {
        const query = normalize(input.value.trim());
        const isNumber = /^\d+$/.test(query);
        let found = 0;

        rows.forEach(function (row) {
            const match = !query || (isNumber ? row.number === query : row.text.includes(query));
            row.li.hidden = !match;
            if (match) found++;
        });
        groups.forEach(function (group) {
            group.hidden = !group.querySelector('.rows li:not([hidden])');
        });

        details.open = Boolean(query);
        status.textContent = '';
        if (query) {
            const link = document.createElement('a');
            link.href = input.form.action + '?q=' + encodeURIComponent(input.value.trim());
            link.textContent = 'Buscar también en las respuestas y en Beddome';
            status.append(found === 1 ? '1 pregunta. ' : found + ' preguntas. ', link);
        }
    }

    input.addEventListener('input', filter);
    if (input.value) filter();
})();
