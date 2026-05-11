import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const getPhonetic = (str) => {
    if (!str) return "";
    let s = str.toUpperCase().trim();
    s = s.replace(/H/g, '').replace(/V/g, 'B').replace(/K|QU|Q/g, 'C').replace(/Z|S/g, 'C');
    s = s.replace(/G|J/g, 'X').replace(/Y/g, 'LL').replace(/CH/g, 'X').replace(/W/g, 'U');
    s = s.replace(/(.)\1+/g, '$1'); 
    return s;
};

const CONNECTIVITY_RULES = {
    "3": ["5", "35"], "5": ["3", "10", "35"], "25": ["18", "35"], 
    "41": ["35", "43"], "29": ["30", "31", "32"]
};

const INDEXED_BULLETINS = [
    { name: "KOLA", owner: "Refrescos PTY", class: "32", bulletin: "425" },
    { name: "SAMSUNG VISION", owner: "Samsung Electronics", class: "9", bulletin: "423" },
    { name: "CASSA BELLA", owner: "Hogar y Estilo", class: "35", bulletin: "420" },
    { name: "KAZZA", owner: "Constructora del Norte", class: "37", bulletin: "418" },
    { name: "BENLEY", owner: "Modas Benley", class: "25", bulletin: "412" },
    { name: "CREDI-YA", owner: "Finanzas Express", class: "36", bulletin: "410" },
    { name: "CREDIYA PTY", owner: "Préstamos Rápidos S.A.", class: "35", bulletin: "408" }
];

app.get('/api/analyze', (req, res) => {
    const query = req.query.q || "";
    const targetClass = req.query.c || "ALL"; // Por defecto todas
    
    const searchPhonetic = getPhonetic(query);

    const matches = INDEXED_BULLETINS.map(item => {
        const itemPhonetic = getPhonetic(item.name);
        let similarity = 0;
        if (itemPhonetic === searchPhonetic) similarity = 100;
        else if (itemPhonetic.includes(searchPhonetic) || searchPhonetic.includes(itemPhonetic)) similarity = 85;
        else if (itemPhonetic[0] === searchPhonetic[0]) similarity = 40;

        // Lógica de filtrado inteligente
        const isExactClass = item.class === targetClass;
        const isRelatedClass = (CONNECTIVITY_RULES[targetClass] || []).includes(item.class);
        const shouldInclude = targetClass === "ALL" || isExactClass || isRelatedClass;

        if (!shouldInclude && similarity < 90) return null;

        return { 
            ...item, 
            similarity, 
            riskLevel: isExactClass ? 'CRÍTICO' : (isRelatedClass ? 'ALTO' : 'INFORMATIVO'),
            reason: isExactClass ? 'Misma Clase' : (isRelatedClass ? 'Clase Relacionada' : 'Similitud Fonética Global')
        };
    }).filter(m => m !== null && (m.similarity > 30));

    res.json({ results: matches.sort((a, b) => b.similarity - a.similarity) });
});

app.listen(5175, () => {
    console.log(`🚀 SERVIDOR DE ANÁLISIS GLOBAL EN PUERTO 5175`);
});
