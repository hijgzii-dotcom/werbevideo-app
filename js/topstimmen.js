// Die 7 empfohlenen Stimmen für jedes Land. Nur englisch- und deutschsprachige Länder (Entscheidung vom 23.12.2026).
// Auswahl vom 23.12.2026: Beliebtheit (json2video.com), Beschreibung und gemessene Betonung in den Hörproben. Neu prüfen, wenn Stimmen verschwinden.
import { STIMMEN_QWEN } from './qwen.js';

const PROBE = 'https://storage.googleapis.com/eleven-public-prod/';
const eleven = (id, name, probe) => ({ dienst: 'elevenlabs', id, name, vorschau: `${PROBE}${probe.replace('/ID/', `/${id}/`)}.mp3` });
const qwen = (id, name) => ({ dienst: 'qwen', id, name, vorschau: STIMMEN_QWEN.find(v => v.id === id)?.vorschau });
const gratis = (id, name) => ({ dienst: 'qwengratis', id, name });

// Den alten „Adam“ (pNInz6obpgDQGcFmaJgB) schaltet ElevenLabs mit allen Standard-Stimmen am 31.12.2026 ab. Das ist seine Neuauflage.
const ADAM = { dienst: 'elevenlabs', id: 'eGSd0uV8dNQnZuEEX9lu', name: 'Adam (männlich, dominant)', vorschau: `${PROBE}premade/voices/pNInz6obpgDQGcFmaJgB/d6905d7a-dd26-4187-bfff-1bd3a5ea7cac.mp3` };

// sprache: in dieser Sprache sprechen die Stimmen. Fehlt sie, gelten sie für alle Videos.
export const TOP = {
  WIR: { name: 'Unsere Auswahl', hinweis: 'Helmut ist eine deutsche Stimme und kann auf Englisch einen Akzent haben. Für ihn gibt es keine kostenlose Hörprobe, nur den Test mit Schlüssel.', stimmen: [
    ADAM,
    { dienst: 'elevenlabs', id: 'OwYx4Jd2f6DQax9m8SVa', name: 'Helmut (männlich, natürlich)' },
  ] },
  US: { name: 'USA', sprache: 'en', stimmen: [
    eleven('yl2ZDV1MzN4HbQJbMihG', 'Alex (männlich, energisch)', 'custom/voices/ID/TxJIOexqYqCv1Dzexs6Y'),
    qwen('Brian_v3.1', 'Brian (männlich, starke Betonung)'),
    ADAM,
    eleven('15CVCzDByBinCIoCblXo', 'Lucan Rook (männlich, energisch)', 'XfNHbUnzYlfKcyqwGAOVIYehri33/voices/ID/7b63eb9a-f231-4f7e-8214-5810a5913b2e'),
    qwen('David_v3.1', 'David (männlich, tief)'),
    eleven('kPzsL2i3teMYv0FxEYQ6', 'Brittney (weiblich, Social Media)', 'custom/voices/ID/4sLh92VdgT3Hppimhb4W'),
    gratis('Ryan', 'Ryan (männlich, kraftvoll)'),
  ] },
  GB: { name: 'Großbritannien', sprache: 'en', stimmen: [
    eleven('UaYTS0wayjmO9KD1LR4R', 'Asher (männlich, selbstsicher)', 'database/workspace/f1affe425a5841d88b0c1f6aa4666fc0/voices/ID/EKm8pgubX31EKqlrFvpE'),
    eleven('giAoKpl5weRTCJK7uB9b', 'Owen (männlich, Erzähler)', 'database/user/5dVkyvf9hWQ7Nsxgwk1qbTBVxc63/voices/ID/Yv1QpsmTg5t6ccDghMdi'),
    qwen('Eric_v3.1', 'Eric (männlich, starke Betonung)'),
    eleven('Fahco4VZzobUeiPqni1S', 'Archer (männlich, Gespräch)', 'database/user/H8fljyNoujV57QrTUGG0DCtAt4M2/voices/ID/BYI5QD0F6odzbXe3n2Nl'),
    qwen('Luca_v3.1', 'Luca (männlich)'),
    eleven('oW8bn5YtBB89X2nJ0DT9', 'Verity (weiblich, schnell, lustig)', 'database/workspace/74153da071174f7f8dd35a526d6db5d4/voices/ID/GTdRKV5twarPIEzU4Lid'),
    eleven('ZF6FPAbjXT4488VcRRnw', 'Amelia (weiblich, begeistert)', 'custom/voices/ID/PXswrdJcgsGr8VdoVA43'),
  ] },
  CA: { name: 'Kanada', sprache: 'en', hinweis: 'Brian und Andy sprechen amerikanisch. Das klingt in Kanada fast gleich.', stimmen: [
    eleven('9XfYMbJVZqPHaQtYnTAO', 'Cody (männlich, energisch)', 'database/user/T7bhqxLyENgRaSgfnqhPa6vPSID2/voices/ID/vTmGbR3nppV8ACLRG0AT'),
    eleven('w4Z9gYJrajAuQmheNbVn', 'Haseeb (männlich, begeistert)', 'custom/voices/ID/gBOWMI6EAWXwGJpXK7uZ'),
    qwen('Brian_v3.1', 'Brian (männlich, starke Betonung)'),
    eleven('CGv6jJfHyvyDsrhuAjcD', 'Ben (männlich, warm)', 'database/user/ycVpxLCRMYOJdtmnaQAzVxu3fCL2/voices/ID/UkFeqLC1A4twTiMuoHkx'),
    qwen('Andy_v3.1', 'Andy (männlich)'),
    eleven('Ek5r3nH4XIzrHbsiiNnj', 'Karen (weiblich, selbstsicher)', 'database/user/PPL3BILUbNMSeCrcIYTFBKqhuAu1/voices/ID/yjzD3YrOGGcN79en18tq'),
    eleven('TgnhEILA8UwUqIMi20rp', 'Jenna (weiblich, warm)', 'database/user/eFiNAkiBPjPhvrN6QD2zAnlnApt2/voices/ID/qWh81aKYbMv6xt2Xy6Cf'),
  ] },
  AU: { name: 'Australien', sprache: 'en', stimmen: [
    eleven('DwI0NZuZgKu8SNwnpa1x', 'Russo (männlich, dramatisch)', 'custom/voices/ID/izZcn07bJlaHD8HCWvmF'),
    eleven('aGkVQvWUZi16EH8aZJvT', 'Steve (männlich)', 'custom/voices/ID/hUdpJvUH4knIjWwEeGyu'),
    eleven('abRFZIdN4pvo8ZPmGxHP', 'Lee (männlich)', 'custom/voices/ID/Hh7MqOwBwF2DN9bl1CmM'),
    eleven('7AJyv0vI6pBx5JTb9p6C', 'Charlie (männlich, tief, energisch)', 'database/workspace/5a98d22e63514ae595d33fc30c3ec50b/voices/ID/163f5b06-5ad5-46c2-8640-0f93e8b076f5'),
    eleven('aEO01A4wXwd1O8GPgGlF', 'Arabella (weiblich, mitreißend)', 'database/user/rXPvBAYLgtWWSz1trBzQCzJldqC2/voices/ID/B0TnT9nA9kj4OFUzZ3BQ'),
    eleven('56bWURjYFHyYyVf490Dp', 'Emma (weiblich, warm)', 'database/user/9xPYXJTh5jOgHcAlNS36stwBz8E3/voices/ID/wwX8nkhOs7XXZOoJz328'),
    eleven('U9VgC8Xinl7nnNsyDd3J', 'Rachel (weiblich, locker)', 'database/workspace/e39d5283da9645ab860f41004d2363d5/voices/ID/TDMHtDZH9GyrY1k2CTUu'),
  ] },
  DE: { name: 'Deutschland', sprache: 'de', stimmen: [
    eleven('eJHgBguIWw9PtA4GHbSP', 'Clemens (männlich, laut)', 'custom/voices/ID/uHMFTlSe35d6hz6jwgtG'),
    eleven('g1jpii0iyvtRs8fqXsd1', 'Helmut (männlich, Filmtrailer)', 'database/workspace/f7bdadfcbeee4834b0ff20350eae8943/voices/ID/K0bI3iMopEshg4gOoZie'),
    eleven('nsFsExJHz4xV1sOX6Kdn', 'Christian Plasa (männlich, dynamisch)', 'database/workspace/408f5707fa3a40c1b8a789ad0430380e/voices/ID/rKyVND68JwbPvPEgQ07Q'),
    eleven('Ay1WwRHxUsu3hEeAp8JZ', 'Anton (männlich, kräftig)', 'custom/voices/ID/nSh0Cz2uMZvlfKaswi6M'),
    eleven('uvysWDLbKpA4XvpD3GI6', 'Leonie (weiblich, mitreißend)', 'custom/voices/ID/ezhAOHUNyJPqr5RGmaxn'),
    eleven('v3V1d2rk6528UrLKRuy8', 'Susi (weiblich, meistbenutzt)', '1KI0h0RJuscE0Ta9tVvydENJ9JF3/voices/ID/8aab3a1d-2faf-4de4-b229-f3a2ebb21c43'),
    qwen('qwen-audio-3.1-tts-flash-lerche_de', 'Lerche'),
  ] },
  IE: { name: 'Irland', sprache: 'en', stimmen: [
    eleven('qwaVDEGNsBllYcZO1ZOJ', 'Patrick (männlich, mitreißend)', 'database/user/KTa76nXaIidZHLHMJdUUmjIvxl72/voices/ID/b5f2ca62-a071-4d7b-8ec5-c9843c07ba73'),
    eleven('DbwWo4rVEd5NrejHYUnm', 'Jessica Gallagher (weiblich, klar)', 'database/user/2e2FdivPbOaPMmHrlaXMW1H8IZR2/voices/ID/G8V5ryPh7KUI4EfkSBcL'),
    eleven('t6WJWTYTryhcQnrBHdCr', 'Louisamay (weiblich, mitreißend)', 'database/user/ersG3RCNCTRpe9MK8jEdRK0SUd32/voices/ID/10fc89cd-43ad-4482-8905-f61b664276df'),
    eleven('9TYDukkUVpJPDSIuv3ir', 'Darren (männlich, tief)', 'database/workspace/f55d194956f24d8b93d7015770816bc9/voices/ID/aQAsLr1t86pKE3RPKagY'),
    eleven('73JgZZFYmivaO9TzZpzc', 'Richie (männlich, tief)', 'database/user/5TeG4llWfefbJsuiBq9HNlG7sGG3/voices/ID/cc60f786-f789-4b86-9876-10785dd72c1a'),
    eleven('3b8fXc91YHS1i2DYAlBQ', 'Laura (weiblich, natürlich)', 'database/workspace/17d2c21b638f4c67bcb395e1d3a2cde6/voices/ID/hbzX0vmKCxa3klNERWZD'),
    eleven('2fe8mwpfJcqvj9RGBsC1', 'Keanan (männlich, natürlich)', 'database/user/qV8YKyKlq6TdmJmwYWUsdULvIkT2/voices/ID/pzWaX4rZXo3FPopZhNqC'),
  ] },
};
const manuel = eleven('s5Ck9ZGHGnX8GsAkilrd', 'Manuel (männlich, Österreich)', 'database/workspace/f6809fa8ab224fc5936b732e5950e300/voices/ID/uOnmrP7nyJMFofYOSpKD');
const singapur = [TOP.US.stimmen[0], TOP.GB.stimmen[0], TOP.US.stimmen[1], TOP.GB.stimmen[1], TOP.US.stimmen[5], TOP.GB.stimmen[6], TOP.US.stimmen[6]];
Object.assign(TOP, {
  SG: { name: 'Singapur', sprache: 'en', stimmen: singapur, hinweis: 'Eigene Stimmen aus Singapur gibt es in der Rangliste keine. Das sind die besten aus den USA und Großbritannien.' },
  AT: { name: 'Österreich', sprache: 'de', stimmen: [manuel, ...TOP.DE.stimmen.slice(0, 6)], hinweis: 'Nur Manuel spricht österreichisch. Die anderen sechs sprechen Hochdeutsch.' },
  CH: { name: 'Schweiz', sprache: 'de', stimmen: TOP.DE.stimmen, hinweis: 'Schweizer Stimmen gibt es in der Rangliste bei ElevenLabs keine. Diese sieben sprechen Hochdeutsch.' },
});
