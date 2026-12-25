"""Topics of the catechism and the paintings that open each one.

All the paintings are CC0 works from The Cleveland Museum of Art open access
collection, so they can be used freely, also in products for sale.
"""

MUSEUM = "https://clevelandart.org/art/"


def _painting(
    file: str,
    title: str,
    author: str,
    date: str,
    accession: str,
    size: tuple,
    focus: str,
) -> dict:
    return {
        "file": file,
        "title": title,
        "author": author,
        "date": date,
        "url": MUSEUM + accession,
        "width": size[0],
        "height": size[1],
        "focus": focus,
    }


PAINTINGS = {
    p["file"]: p
    for p in [
        _painting("crepusculo", "Crepúsculo en el desierto", "Frederic Edwin Church", "1860", "1965.233", (2200, 1373), "50% 62%"),
        _painting("san-jeronimo", "San Jerónimo", "Hendrick ter Brugghen", "hacia 1621", "1977.2", (1600, 1986), "50% 62%"),
        _painting("monte-starr-king", "El monte Starr King, Yosemite", "Albert Bierstadt", "1866", "1922.684", (1600, 1084), "50% 45%"),
        _painting("memento-mori", "Memento mori", "William Michael Harnett", "1879", "1965.235", (1600, 1190), "50% 48%"),
        _painting("pastora", "Pastora con ovejas", "Charles-Émile Jacque", "hacia 1876", "1996.273", (1600, 1093), "50% 40%"),
        _painting("tormenta", "Tormenta en las montañas", "Frederic Edwin Church", "1847", "1969.52", (1600, 1927), "50% 55%"),
        _painting("manana-tras-tormenta", "Mañana tras una tormenta en el mar", "Winslow Homer", "1900-1903", "1924.195", (1600, 965), "50% 45%"),
        _painting("interior-iglesia", "Interior de una iglesia", "Emanuel de Witte", "hacia 1680", "1971.1", (1600, 1851), "50% 62%"),
        _painting("anciano-en-oracion", "Anciano en oración", "Seguidor de Rembrandt", "década de 1660 o posterior", "1967.16", (1600, 1938), "50% 36%"),
    ]
}  # fmt: skip

TOPICS = [
    {"slug": "la-palabra-de-dios", "name": "La Palabra de Dios", "first": 1, "last": 6, "painting": "san-jeronimo"},
    {"slug": "dios-y-sus-obras", "name": "Dios y Sus obras", "first": 7, "last": 15, "painting": "monte-starr-king"},
    {"slug": "la-caida-y-el-pecado", "name": "La Caída y el pecado", "first": 16, "last": 23, "painting": "memento-mori"},
    {"slug": "cristo-y-la-redencion", "name": "Cristo y la redención", "first": 24, "last": 43, "painting": "pastora"},
    {"slug": "los-diez-mandamientos", "name": "Los Diez Mandamientos", "first": 44, "last": 86, "painting": "tormenta"},
    {"slug": "fe-y-arrepentimiento", "name": "Fe y arrepentimiento", "first": 87, "last": 92, "painting": "manana-tras-tormenta"},
    {"slug": "palabra-bautismo-y-cena", "name": "Palabra, bautismo y Cena", "first": 93, "last": 104, "painting": "interior-iglesia"},
    {"slug": "la-oracion", "name": "La oración", "first": 105, "last": 114, "painting": "anciano-en-oracion"},
]  # fmt: skip
