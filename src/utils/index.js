import reactStringReplace from 'react-string-replace';

export function highlightHashtag(text) {
    return reactStringReplace(text, /#([^\s#.,;!?]+)/g, (match) => (
        `<a href='#'>#${match}</a>`
    )).join('')
}