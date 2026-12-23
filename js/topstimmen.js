// Die 8 empfohlenen ElevenLabs-Stimmen für jedes Land. Auswahl vom 23.12.2026: viel benutzt (Rangliste von json2video.com,
// Zeichen in 12 Monaten) und passend zu lauten Videos mit Betonung. Neu prüfen, wenn Stimmen verschwinden.
// probe: Ordner und Name der Hörprobe bei ElevenLabs. Fehlt sie, öffnet die App die Seite der Stimme.
const PROBE = 'https://storage.googleapis.com/eleven-public-prod/';
const stimme = sprache => (id, name, probe) => ({ dienst: 'elevenlabs', id, name, sprache, ...(probe ? { vorschau: `${PROBE}${probe.replace('ID', id)}.mp3` } : { seite: `https://json2video.com/ai-voices/elevenlabs/voices/${id}/` }) });
const en = stimme('en'), de = stimme('de');

const OTTO = de('FTNCalFNG5bRnkkaP5Ug', 'Otto (männlich, locker)', 'custom/voices/ID/MQ8WiEa4ozV4HevPeMba'),
  SUSI = de('v3V1d2rk6528UrLKRuy8', 'Susi (weiblich, meistbenutzt)', '1KI0h0RJuscE0Ta9tVvydENJ9JF3/voices/ID/8aab3a1d-2faf-4de4-b229-f3a2ebb21c43'),
  BEN = de('aTTiK3YzK3dXETpuDE2h', 'Ben (männlich, jung)', 'custom/voices/ID/yyLoue2p52RyHoDlXIeU'),
  HELMUT = de('g1jpii0iyvtRs8fqXsd1', 'Helmut (männlich, Filmtrailer)', 'database/workspace/f7bdadfcbeee4834b0ff20350eae8943/voices/ID/K0bI3iMopEshg4gOoZie'),
  CLEMENS = de('eJHgBguIWw9PtA4GHbSP', 'Clemens (männlich, laut)', 'custom/voices/ID/uHMFTlSe35d6hz6jwgtG'),
  LEA = de('7eVMgwCnXydb3CikjV7a', 'Lea (weiblich, klar)', 'custom/voices/ID/zMitELWPfkgqNXLr2X9t'),
  MARK = de('fzqS9sNPYJhLlhsfDm0l', 'Mark (männlich, lustig)', 'database/workspace/9a6c3cc0179149b8ba3e9f5098f0e106/voices/ID/aOSCAOMyjmWcIGmza6Vm'),
  CAROLA = de('K75lPKuh15SyVhQC1LrE', 'Carola (weiblich, scharf)', '5ei0MqicAANlsSFIQjEs6ffqAsA3/voices/ID/4148b6cd-757d-4551-992d-2b218a520ef5');
const DEUTSCH = [HELMUT, CLEMENS, OTTO, BEN, SUSI, MARK, LEA, CAROLA];

export const TOP = {
  US: [
    en('pNInz6obpgDQGcFmaJgB', 'Adam (männlich, dominant)', 'premade/voices/ID/d6905d7a-dd26-4187-bfff-1bd3a5ea7cac'),
    en('ODq5zmih8GrVes37Dizd', 'Patrick (männlich, schreit)', 'premade/voices/ID/0ebec87a-2569-4976-9ea5-0170854411a9'),
    en('IRHApOXLvnW57QJPQH2P', 'Adam (männlich, dunkel und hart)'),
    en('TX3LPaxmHKxFdv7VOQHJ', 'Liam (männlich, energisch)', 'premade/voices/ID/63148076-6363-42db-aea8-31424308b92c'),
    en('uju3wxzG5OhpWcoi3SMy', 'Michael C. Vincent (männlich, selbstsicher)', 'custom/voices/ID/ixYUu11jiy8LIVZidnvA'),
    en('yl2ZDV1MzN4HbQJbMihG', 'Alex (männlich, energisch)', 'custom/voices/ID/TxJIOexqYqCv1Dzexs6Y'),
    en('kPzsL2i3teMYv0FxEYQ6', 'Brittney (weiblich, Social Media)', 'custom/voices/ID/4sLh92VdgT3Hppimhb4W'),
    en('tnSpp4vdxKPjI9w0GnoV', 'Hope (weiblich, fröhlich)', 'custom/voices/ID/LiIyxRT1qFJ1QJPr8sWl'),
  ],
  GB: [
    en('ZF6FPAbjXT4488VcRRnw', 'Amelia (weiblich, begeistert)', 'custom/voices/ID/PXswrdJcgsGr8VdoVA43'),
    en('goT3UYdM9bhm0n2lmKQx', 'Edward (männlich, dunkel)', 'database/user/5pJrHdqy3wdQOM1KGVsiuf2OJQ12/voices/ID/8e1e53b7-9320-4bab-acf2-86d7e77d1b8b'),
    en('Fahco4VZzobUeiPqni1S', 'Archer (männlich, Gespräch)', 'database/user/H8fljyNoujV57QrTUGG0DCtAt4M2/voices/ID/BYI5QD0F6odzbXe3n2Nl'),
    en('G17SuINrv2H9FC6nvetn', 'Christopher (männlich, vertrauensvoll)', 'custom/voices/ID/ofEmJDtVvrmeL3OEs0ig'),
    en('Se2Vw1WbHmGbBbyWTuu4', 'Allison (weiblich, angenehm)', 'custom/voices/ID/3criMPMqBy1hVGIVhW2Q'),
    en('NNl6r8mD7vthiJatiJt1', 'Bradford (männlich, ausdrucksstark)'),
    en('19STyYD15bswVz51nqLf', 'Samara X (weiblich, ruhig)', 'database/workspace/65ce3d25b2034bf0b490a868052eff08/voices/ID/zl9HbPmiEEiOdhvLunad'),
    en('lcMyyd2HUfFzxdCaC4Ta', 'Lucy (weiblich, frisch)', 'database/user/On0pjHuDnweq0BS7b0qVjhIq37i1/voices/ID/iutd7IQOhAGGiTAJT0X8'),
  ],
  IE: [
    en('qwaVDEGNsBllYcZO1ZOJ', 'Patrick (männlich, mitreißend)', 'database/user/KTa76nXaIidZHLHMJdUUmjIvxl72/voices/ID/b5f2ca62-a071-4d7b-8ec5-c9843c07ba73'),
    en('DbwWo4rVEd5NrejHYUnm', 'Jessica Gallagher (weiblich, klar)', 'database/user/2e2FdivPbOaPMmHrlaXMW1H8IZR2/voices/ID/G8V5ryPh7KUI4EfkSBcL'),
    en('t6WJWTYTryhcQnrBHdCr', 'Louisamay (weiblich, mitreißend)', 'database/user/ersG3RCNCTRpe9MK8jEdRK0SUd32/voices/ID/10fc89cd-43ad-4482-8905-f61b664276df'),
    en('9TYDukkUVpJPDSIuv3ir', 'Darren (männlich, tief)', 'database/workspace/f55d194956f24d8b93d7015770816bc9/voices/ID/aQAsLr1t86pKE3RPKagY'),
    en('odyUrTN5HMVKujvVAgWW', 'Emily (weiblich, natürlich)'),
    en('73JgZZFYmivaO9TzZpzc', 'Richie (männlich, tief)', 'database/user/5TeG4llWfefbJsuiBq9HNlG7sGG3/voices/ID/cc60f786-f789-4b86-9876-10785dd72c1a'),
    en('3b8fXc91YHS1i2DYAlBQ', 'Laura (weiblich, natürlich)', 'database/workspace/17d2c21b638f4c67bcb395e1d3a2cde6/voices/ID/hbzX0vmKCxa3klNERWZD'),
    en('2fe8mwpfJcqvj9RGBsC1', 'Keanan (männlich, natürlich)', 'database/user/qV8YKyKlq6TdmJmwYWUsdULvIkT2/voices/ID/pzWaX4rZXo3FPopZhNqC'),
  ],
  DE: DEUTSCH,
  AT: [de('s5Ck9ZGHGnX8GsAkilrd', 'Manuel (männlich, Österreich)', 'database/workspace/f6809fa8ab224fc5936b732e5950e300/voices/ID/uOnmrP7nyJMFofYOSpKD'), HELMUT, CLEMENS, OTTO, BEN, SUSI, MARK, LEA],
  CH: DEUTSCH,
};
// Was man zu einem Land wissen muss
export const HINWEIS = {
  AT: 'Nur Manuel spricht österreichisch. Die anderen sieben sprechen Hochdeutsch.',
  CH: 'Schweizer Stimmen gibt es in der Rangliste bei ElevenLabs keine. Diese acht sprechen Hochdeutsch.',
};
