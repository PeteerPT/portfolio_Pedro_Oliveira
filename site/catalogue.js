// Local catalogue. The audio files are never preloaded.
(()=>{
'use strict';
const songs=[
 {
  "id": 1,
  "title": "Café de Janela",
  "category": "cafe",
  "duration": 113
 },
 {
  "id": 2,
  "title": "Último Elétrico",
  "category": "noite",
  "duration": 125
 },
 {
  "id": 3,
  "title": "Pixel de Chuva",
  "category": "chuva",
  "duration": 86
 },
 {
  "id": 4,
  "title": "Maré Baixa",
  "category": "bossa",
  "duration": 126
 },
 {
  "id": 5,
  "title": "Suspender",
  "category": "foco",
  "duration": 108
 },
 {
  "id": 6,
  "title": "Guardar Jogo",
  "category": "arcade",
  "duration": 115
 },
 {
  "id": 7,
  "title": "Mesa do Canto",
  "category": "cafe",
  "duration": 121
 },
 {
  "id": 8,
  "title": "Linha de Comandos",
  "category": "foco",
  "duration": 132
 },
 {
  "id": 9,
  "title": "Chuva nos Vidros",
  "category": "chuva",
  "duration": 136
 },
 {
  "id": 10,
  "title": "Sombra na Areia",
  "category": "bossa",
  "duration": 116
 },
 {
  "id": 11,
  "title": "Turno da Noite",
  "category": "noite",
  "duration": 118
 },
 {
  "id": 12,
  "title": "Ecrã de Pausa",
  "category": "arcade",
  "duration": 104
 },
 {
  "id": 13,
  "title": "Mais uma Bica",
  "category": "cafe",
  "duration": 118
 },
 {
  "id": 14,
  "title": "Foco Suave",
  "category": "foco",
  "duration": 143
 },
 {
  "id": 15,
  "title": "Rua Molhada",
  "category": "chuva",
  "duration": 124
 },
 {
  "id": 16,
  "title": "Varanda ao Sul",
  "category": "bossa",
  "duration": 132
 },
 {
  "id": 17,
  "title": "Faróis na Serra",
  "category": "noite",
  "duration": 120
 },
 {
  "id": 18,
  "title": "Um Crédito",
  "category": "arcade",
  "duration": 115
 },
 {
  "id": 19,
  "title": "Disco de Vinil",
  "category": "cafe",
  "duration": 124
 },
 {
  "id": 20,
  "title": "Modo Silencioso",
  "category": "foco",
  "duration": 136
 },
 {
  "id": 21,
  "title": "Depois da Trovoada",
  "category": "chuva",
  "duration": 119
 },
 {
  "id": 22,
  "title": "Passeio de Domingo",
  "category": "bossa",
  "duration": 114
 },
 {
  "id": 23,
  "title": "Avenida Vazia",
  "category": "noite",
  "duration": 135
 },
 {
  "id": 24,
  "title": "Memória de 8 Bits",
  "category": "arcade",
  "duration": 122
 },
 {
  "id": 25,
  "title": "Leite e Canela",
  "category": "cafe",
  "duration": 128
 },
 {
  "id": 26,
  "title": "Uma Coisa de Cada Vez",
  "category": "foco",
  "duration": 130
 },
 {
  "id": 27,
  "title": "À Espera do Autocarro",
  "category": "chuva",
  "duration": 110
 },
 {
  "id": 28,
  "title": "Fim de Tarde",
  "category": "bossa",
  "duration": 126
 },
 {
  "id": 29,
  "title": "Luzes no Retrovisor",
  "category": "noite",
  "duration": 120
 },
 {
  "id": 30,
  "title": "Continuar Amanhã",
  "category": "arcade",
  "duration": 113
 }
];
const names={"all": ["Todas", "All", "Toutes", "Todas"], "cafe": ["Café Jazz", "Jazz Café", "Café jazz", "Café jazz"], "foco": ["Foco", "Focus", "Concentration", "Concentración"], "chuva": ["Chuva", "Rain", "Pluie", "Lluvia"], "bossa": ["Bossa Nova", "Bossa Nova", "Bossa Nova", "Bossa Nova"], "noite": ["Noite", "Night", "Nuit", "Noche"], "arcade": ["Arcade", "Arcade", "Arcade", "Arcade"]};
const categories=Object.keys(names).filter(k=>k!=='all');
const label=(category,lang=document.documentElement.lang)=> (names[category]||names.all)[({pt:0,en:1,fr:2,es:3})[lang.slice(0,2)]||0];
const ids=category=>songs.filter(s=>!categories.includes(category)||s.category===category).map(s=>s.id);
window.PO95Music={songs,categories,label,ids};
})();
