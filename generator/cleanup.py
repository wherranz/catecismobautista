"""Repair the glitches that the conversion of the printed book left in the data.

The JSON file is kept as it is; everything is fixed when it is loaded. No text is
made up: the rules only remove noise or put a phrase back where it belongs.
"""

import re

# In the notes of the book the digits became the symbols of the same keys:
# "(Job '(:*))" is Job 39:27.
_NOISE = r"[#*'!$%&\"():,; ]"
_CITATION = re.compile(
    rf"\s*\((?:[#*] )?(?:Job|[A-ZÉ][a-záéíóú]{{2}}\.) {_NOISE}+"
    rf"(?:(?:al|Jua\.) {_NOISE}+)*(\[RVR60\]\))?"
)

# Items that no rule can fix, by question, section and item
_VERSES = {
    # Footnotes that landed in the middle of the verse
    (9, 4, 4): "Bautizándolos en el nombre del Padre y del Hijo y del Espíritu Santo",
    (64, 6, 1): (
        "He aquí, yo creo cielos nuevos y una tierra nueva, y no serán recordadas "
        "las cosas primeras ni vendrán a la memoria"
    ),
    # The book has nothing legible here: only the reference remains
    (8, 3, 3): "",
    # A footnote landed in the middle of the sentence
    (
        50,
        1,
        1,
    ): ", porque todos los pueblos andan cada uno en el nombre de su dios. Pero,",
}


_QUESTIONS = {
    # Footnotes that landed in the middle of the question
    (63, 1, 4): "¿Y [deberíamos acordarnos de él] cuando se acaba?",
    (64, 3, 3): "¿Honró Cristo este día con Su presencia?",
    (22, 5, 2): "¿Está expuesto [el hombre caído] a enfermedades corporales?",
}
# The note inside this item says Genesis 28:7, which is where the story is
_REFERENCES = {(69, 1, 4): "Génesis 28:7"}


def clean_text(text: str) -> str:
    """Restore dashes (read as "¾") and split words; drop footnote numbers."""
    text = re.sub(r"(^|\s)¾\s*", r"\1—", text)
    text = text.replace("¾", "—")
    # Footnote numbers glued to a word ("civilidad56")
    text = re.sub(r"(?<=[a-záéíóúñ\],])\d{2,3}(?!\d)", "", text)
    return re.sub(r"(?<=[a-záéíóúñü])- (?=[a-záéíóúñü])", "", text)


def _clean_value(value):
    if isinstance(value, str):
        return clean_text(value)
    if isinstance(value, list):
        return [_clean_value(v) for v in value]
    if isinstance(value, dict):
        return {k: _clean_value(v) for k, v in value.items()}
    return value


def capitalize_question(text: str) -> str:
    """Capitalize the first letter of a text that starts with a question mark."""
    return re.sub(r"^¿([\[{]?)(\w)", lambda m: f"¿{m[1]}{m[2].upper()}", text)


def _balance_quotes(text: str) -> str:
    """Close a quotation left open, or drop a closing mark without opening."""
    if text.count("«") > text.count("»"):
        body, version = re.fullmatch(r"(.*?)( \[RVR60\])?", text).groups()
        return f"{body}»{version or ''}"
    if text.endswith("»") and text.count("»") > text.count("«"):
        return text[:-1]
    return text


def _split_link(text: str) -> tuple[str, str]:
    """Separate the words that lead to the next question ("Por tanto,")."""
    match = re.search(
        r"(?:^|(?<=[.\])»\w])) *((?:Pero|Por tanto|Entonces|Y|Sin embargo),(?: .*,)?)$",
        text,
    )
    if match and match.start() > 0:
        return text[: match.start()].rstrip(), match[1]
    return text, ""


def _repair_item(item: dict, key: tuple) -> str:
    """Repair one item in place and return the link to the next question."""
    verse = _VERSES.get(key, item.get("verse", ""))
    verse = verse.replace("§", "").strip()
    verse = _CITATION.sub(lambda m: " [RVR60]" if m[1] else "", verse)
    verse = re.sub(r"\.\d+(?=\s|$)", ".", verse)

    item["reference"] = _REFERENCES.get(key, item.get("reference", ""))

    link = ""
    if re.match(r"[.,] ", verse):
        verse, link = _split_link(verse)
        mark, rest = verse[0], verse[2:].strip().rstrip(".,")
        if mark == "." and rest.startswith("«") and "»" not in rest:
            # A quotation after a full stop is the verse itself
            verse = rest[1:]
        else:
            # Beddome's own words, which go on from the answer
            answer = item["answer"].rstrip(".")
            item["answer"] = f"{answer}{mark} {_balance_quotes(rest)}."
            verse = ""
    if verse.startswith("«") and "»" not in verse:
        verse = verse[1:]
    item["verse"] = verse
    return link


def clean_catechism(data: dict) -> dict:
    """Return the catechism with its texts repaired."""
    data = _clean_value(data)
    for q in data["questions"]:
        q["question"] = capitalize_question(q["question"])
        # Footnote 64 follows the answer to question 47
        q["full_answer"] = re.sub(r" 64 La ley moral se llama.*", "", q["full_answer"])
        for g, group in enumerate(q.get("beddome_expansion", []), 1):
            link = ""
            for i, item in enumerate(group.get("items", []), 1):
                key = (q["number"], g, i)
                question = _QUESTIONS.get(key, item.get("question", ""))
                if link and question.startswith("¿"):
                    item["question"] = f"{link} {question}"
                else:
                    item["question"] = capitalize_question(question)
                link = _repair_item(item, key)
    return data
