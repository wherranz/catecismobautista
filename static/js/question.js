/**
 * Question page: share, copy, and fold the sections of the exposition
 */
(function () {
    'use strict';

    const notice = document.getElementById('aviso');
    const question = document.querySelector('h1').textContent.trim();
    const answer = document.getElementById('respuesta').textContent.trim();
    const url = document.querySelector('link[rel="canonical"]').href;

    function copy(text, message) {
        const done = navigator.clipboard
            ? navigator.clipboard.writeText(text)
            : Promise.reject(new Error('clipboard'));
        done.then(
            function () {
                notice.textContent = message;
            },
            function () {
                notice.textContent = 'No se pudo copiar';
            }
        );
    }

    document.getElementById('copiar').addEventListener('click', function () {
        copy(question + '\n' + answer + '\n' + url, 'Texto copiado');
    });

    document.getElementById('compartir').addEventListener('click', function () {
        if (navigator.share) {
            // The rejection only means that the reader closed the dialog
            navigator.share({ title: question, url: url }).catch(function () {});
        } else {
            copy(url, 'Enlace copiado');
        }
    });

    const fold = document.getElementById('plegar');
    if (fold) {
        fold.addEventListener('click', function () {
            const close = fold.textContent === 'Cerrar todas';
            document.querySelectorAll('.exposition .group').forEach(function (group) {
                group.open = !close;
            });
            fold.textContent = close ? 'Abrir todas' : 'Cerrar todas';
        });
    }
})();
