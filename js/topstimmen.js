// Die 7 empfohlenen Stimmen für die USA, die 15 wichtigsten weiteren TikTok-Shop-Länder und unsere übrigen Länder.
// Auswahl vom 23.12.2026: Beliebtheit (json2video.com), Beschreibung und gemessene Betonung in den Hörproben. Neu prüfen, wenn Stimmen verschwinden.
import { STIMMEN_QWEN } from './qwen.js';

const PROBE = 'https://storage.googleapis.com/eleven-public-prod/';
const eleven = (id, name, probe) => ({ dienst: 'elevenlabs', id, name, vorschau: `${PROBE}${probe.replace('/ID/', `/${id}/`)}.mp3` });
const qwen = (id, name) => ({ dienst: 'qwen', id, name, vorschau: STIMMEN_QWEN.find(v => v.id === id)?.vorschau });
const gratis = (id, name) => ({ dienst: 'qwengratis', id, name });

// sprache: in dieser Sprache sprechen die Stimmen. Videos baut der Bot bisher nur auf Englisch und Deutsch.
export const TOP = {
  US: { name: 'USA', sprache: 'en', stimmen: [
    eleven('yl2ZDV1MzN4HbQJbMihG', 'Alex (männlich, energisch)', 'custom/voices/ID/TxJIOexqYqCv1Dzexs6Y'),
    qwen('Brian_v3.1', 'Brian (männlich, starke Betonung)'),
    eleven('ODq5zmih8GrVes37Dizd', 'Patrick (männlich, schreit)', 'premade/voices/ID/0ebec87a-2569-4976-9ea5-0170854411a9'),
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
    eleven('Xb7hH8MSUJpSbSDYk0k2', 'Alice (weiblich, klar)', 'premade/voices/ID/d10f7534-11f6-41fe-a012-2de1e482d336'),
    eleven('ZF6FPAbjXT4488VcRRnw', 'Amelia (weiblich, begeistert)', 'custom/voices/ID/PXswrdJcgsGr8VdoVA43'),
  ] },
  TH: { name: 'Thailand', sprache: 'th', stimmen: [
    eleven('tKtPl8obOBs5uPMei6yN', 'Ohm (männlich, Erzähler)', 'database/workspace/55b3baf713944a8593eb48e199f613ac/voices/ID/vLHrmMbPQjnPTXoQcOl2'),
    eleven('gretOhnLvBYtpGKHYNOu', 'Guy (männlich, begeistert)', 'database/workspace/c567f9fd139b4ddd98350eb4cc2d662f/voices/ID/1abdbe5c-a17c-4510-a537-3bb435856c59'),
    eleven('kbbaZffYFwh2ZOasWQhN', 'Mart (männlich, mitreißend)', 'database/workspace/bf419fb1c89b42a7bfeab28d1592d18d/voices/ID/r2MYUP6fkFlZq0hz5PAB'),
    eleven('KweYBDvFRBxyw4W6LgGm', 'Ham (männlich, tief)', 'database/workspace/57631dc1a9c64d56a809657abef43512/voices/ID/JSAuDIWYOtnYKdQxKrbg'),
    eleven('UjBxWv1V7fV0cO58n675', 'Beam (weiblich, Social Media)', 'database/workspace/1ce1be4c1c2e419099663ad52f6f507a/voices/ID/Jp4P9OFRyBtkRXnISJrX'),
    eleven('En81wtoi0r2WEiUlDTwo', 'Khem (weiblich, Werbung)', 'database/workspace/0aab4d6237bb4348bf3dd8aa10283864/voices/ID/66a6882c-d2e1-407d-9368-41a283252000'),
    qwen('qwen-audio-3.1-tts-flash-sailom_th', 'Sailom'),
  ] },
  ID: { name: 'Indonesien', sprache: 'id', stimmen: [
    eleven('q8qwd1jY2jS3AWOBeq25', 'Pratama (männlich, selbstsicher)', 'custom/voices/ID/dfUsz6O5uJBm2IUhAmut'),
    eleven('eESTQeTcGUli0jYysKtx', 'Senandika (männlich, jung)', 'database/user/nDhbcJvNH2bxgjsZjnbP78P8kWC3/voices/ID/HRyUDrrtrjwAttuZ9nG9'),
    eleven('plgKUYgnlZ1DCNh54DwJ', 'Dakocan (männlich, fröhlich)', 'database/workspace/3eec0209b926438181358e9dff604f79/voices/ID/HejSq6IywpJ4DZNrJGpv'),
    eleven('GrxM8OEUWBzyFR2xP2Qd', 'Agus (männlich, ausdrucksstark)', 'database/workspace/d5f88ca5c6f344e281203128fd1f3ba9/voices/ID/Q1qO3QFzPDg3GOyCWv4p'),
    eleven('ffTJE9l3Kt2ipEM32UOc', 'Aita (weiblich, ausdrucksstark)', 'database/workspace/80969a6200e540799714e2e88fbeb7e3/voices/ID/dtwVwpAIFe5ijJhidhAa'),
    eleven('iWydkXKoiVtvdn4vLKp9', 'Cahaya (weiblich, mitreißend)', 'database/workspace/a0fbabfcbadb466d99065322c43dcb4c/voices/ID/DZBbt6Ct6WxuyseL9Cn4'),
    qwen('qwen-audio-3.1-tts-flash-embun_id', 'Embun'),
  ] },
  VN: { name: 'Vietnam', sprache: 'vi', stimmen: [
    eleven('KVzG2JMdZJKi6y7cwERP', 'Quang Nguyen (männlich, dynamisch)', 'database/user/aaVU9U8RcJTLZ80aHbgW3PcvNZi1/voices/ID/2f0e77a9-a1d1-4295-ab0b-d3b259810ce8'),
    eleven('6DozafBK77YWCkMMr2Ok', 'Huynh Duong (männlich, energisch)', 'database/user/kbWak3FtLFQjRcvFciaG5df8iTg2/voices/ID/921faf72-650e-4a59-9a90-8e59085a85fb'),
    eleven('faGOoglJYMOx2d1ya5l9', 'Xuan (männlich, motivierend)', 'database/user/csgyY4nh1Ufz0ftTjP8GlmmjHXE2/voices/ID/f41cb339-fac4-47c0-89c1-51ba1341cec0'),
    eleven('aN7cv9yXNrfIR87bDmyD', 'Ninh Đôn (männlich, tief)', 'database/user/sOwFF8ejIvSefUvvGpTJ63HXubh1/voices/ID/hfxx2raRzt2YVxtQiM8H'),
    eleven('qByVAGjXwGlkcRDJoiHg', 'Kiều Linh (weiblich, selbstsicher)', 'database/workspace/29ca19d1407e47fc86008497a8499f88/voices/ID/e95723e3-1ba6-4b30-b302-6e4bcbf5b808'),
    eleven('X0V9HEDEuaVhVqzVPUKM', 'Giang (weiblich, inspirierend)', 'database/workspace/881dc96c1c13419a881a84cf204cd8c4/voices/ID/d2a848d5-704d-460c-b12c-ce5a2ac12149'),
    qwen('qwen-audio-3.1-tts-flash-may_vi', 'May'),
  ] },
  MY: { name: 'Malaysia', sprache: 'ms', stimmen: [
    eleven('NHFTLozDZneDWyQjRGAO', 'Ashraf (männlich, ausdrucksstark)', 'database/workspace/ed9b05e6324c457685490352e9a1ec90/voices/ID/j8EdfTvW0WzbEoHIe4pg'),
    eleven('1uDSnuWUOvbosqTWAzfW', 'Shahrul (männlich, Social Media)', 'database/workspace/ed9b05e6324c457685490352e9a1ec90/voices/ID/2WHfgoBwofdsSrUKkRBj'),
    eleven('jtEc6V0BMZoMqpAMRJbl', 'Rizal (männlich, energisch)', 'database/workspace/ed9b05e6324c457685490352e9a1ec90/voices/ID/dJ6auq7FqXMo8H20AeCI'),
    eleven('dNnVzcebCLVAswzGKvfO', 'Daud M (männlich, Influencer)', 'database/workspace/ed9b05e6324c457685490352e9a1ec90/voices/ID/TTdbQZqTOTxC6RNE9SFE'),
    eleven('qAJVXEQ6QgjOQ25KuoU8', 'Aisyah (weiblich, ausdrucksstark)', 'database/workspace/ed9b05e6324c457685490352e9a1ec90/voices/ID/AQA0OBnfmPzXVT5nvu7D'),
    eleven('tpzx5OBX8kbIrw1S4Pce', 'Aisyah (weiblich, Social Media)', 'database/workspace/ed9b05e6324c457685490352e9a1ec90/voices/ID/xJAfIctSYHeMLg2k258B'),
    qwen('qwen-audio-3.1-tts-flash-bayu_ms', 'Bayu'),
  ] },
  PH: { name: 'Philippinen', sprache: 'fil', stimmen: [
    eleven('K6AzvUWLhMiziMuhhX31', 'Dodong Macoy (männlich, Werbung)', 'database/workspace/00d3e426a4ec48cda2413d7038347603/voices/ID/UapMcsY3DNRZe2DGV0yd'),
    eleven('wxTTgJmdvl6jSH8nXEI8', 'Kuya Archer (männlich, Doku)', 'database/user/iGrDzWHgY0aB80tAyQNgTfJWuW03/voices/ID/qYJ4uFdUGU6BHVc16h3Q'),
    eleven('7tWz9X5zl45gE6bg2uiN', 'Kuya Jerry (männlich, DJ)', 'database/workspace/00d3e426a4ec48cda2413d7038347603/voices/ID/9mLgdVZn02vzC6oehiEw'),
    eleven('P1K0rMb2NHP150zt1hjo', 'Mike (männlich, tief)', 'database/workspace/00d3e426a4ec48cda2413d7038347603/voices/ID/uZghWkyoztoix7gRr0OZ'),
    eleven('EJV7H2baGt5ab95tOoSG', 'Mely Uneskee (weiblich, fröhlich)', 'database/workspace/00d3e426a4ec48cda2413d7038347603/voices/ID/wFC70qQOrhBBE3uxJiCn'),
    eleven('cvnP6nKXpiWGFASDWN3Y', 'Manang Inday (weiblich, energisch)', 'database/workspace/00d3e426a4ec48cda2413d7038347603/voices/ID/W8QmO7w2grbFQMVEX0t0'),
    qwen('qwen-audio-3.1-tts-flash-hiraya_tl', 'Hiraya'),
  ] },
  MX: { name: 'Mexiko', sprache: 'es', stimmen: [
    eleven('iDEmt5MnqUotdwCIVplo', 'Enrique Mondragón (männlich, dynamisch)', 'custom/voices/ID/rS1k8yAe8MGIMeC7Uq4V'),
    eleven('6BEk9bRlUBhlAoIbhBYK', 'Arthur (männlich, fröhlich)', 'custom/voices/ID/tABs449su3OijTcw3x8Y'),
    eleven('lRf3yb6jZby4fn3q3Q7M', 'Tony (männlich, witzig)', 'database/workspace/143b1a247e8e4cb4af41420691211da9/voices/ID/GltXvMU6Fic9Rjwy3trB'),
    eleven('kKcRoM4gR6HLJt6Zupbs', 'Mat Oyarzo (männlich, motivierend)', 'database/user/HBNpZxS7M7ZBqCC6cOM5SZ5u6wz1/voices/ID/3774a118-aeae-472b-a29e-627c9cee98f6'),
    eleven('ay4iqk10DLwc8KGSrf2t', 'Azucena Ortega (weiblich, selbstsicher)', 'database/user/7cODRRgUzqXP1emYkwrL5h9J7Pt2/voices/ID/cEiA5uUJwIauWs92DiQB'),
    eleven('hHjbwzYZW17oh0p05AKv', 'Gabriela (weiblich, warm)', 'custom/voices/ID/KSc2U2vwbUBJfAVLh3hu'),
    qwen('qwen-audio-3.1-tts-flash-brisa_es_mx', 'Brisa'),
  ] },
  BR: { name: 'Brasilien', sprache: 'pt', stimmen: [
    eleven('rpNe0HOx7heUulPiOEaG', 'Diego (männlich, Ansager)', 'ExjJpOEYBjb2W5XCccFWBXpJ0pA3/voices/ID/69643e31-21f1-43c4-8c49-89da52b59157'),
    eleven('36rVQA1AOIPwpA3Hg1tC', 'Matheus (männlich, energisch)', 'custom/voices/ID/ewP6z1S1gE5Mb9nBSNaV'),
    eleven('zNEsdgTUa3ndwKry8Xcq', 'Elvis (männlich, tief)', 'database/user/yrDSGFzufENnjhPf7xUnFyWQviq2/voices/ID/UPzotkNlkMRRiZsO3yba'),
    eleven('Qrdut83w0Cr152Yb4Xn3', 'Paulo (männlich, ausdrucksstark)', 'database/workspace/c4ac53b6ed344b3a93f8c66b7b9d4344/voices/ID/qIxIJ5ey8adKPaB8poOW'),
    eleven('GDzHdQOi6jjf8zaXhCYD', 'Raquel (weiblich, energisch)', 'database/user/t1nBFVlw8ahi8WVJ0bXtyohGNAI2/voices/ID/LCt0ufE4oVO5zb1QbhsQ'),
    eleven('x3mAOLD9WzlmrFCwA1S3', 'Evelin Perdomo (weiblich, ausdrucksstark)', 'database/user/9BSPmhBJkheqxBPDvE6kddOa9rF3/voices/ID/xTJ7rTNlWJnl03Xf9Dru'),
    qwen('qwen-audio-3.1-tts-flash-aurora_pt_br', 'Aurora'),
  ] },
  JP: { name: 'Japan', sprache: 'ja', stimmen: [
    eleven('sRYzP8TwEiiqAWebdYPJ', 'Hatake Kohei (männlich, warm)', 'database/workspace/9f98dd6e368e44c394c7c1727e879ae2/voices/ID/ZoKhgH3Jsu6GZ2BQJema'),
    eleven('GxxMAMfQkDlnqjpzjLHH', 'Kozy (männlich, rau)', 'database/workspace/9157dacef36b4b208fb7b6a0f7d8f835/voices/ID/IMg23SvRC1b5gG2PYOkJ'),
    eleven('3JDquces8E8bkmvbh6Bc', 'Otani (männlich, klar)', 'custom/voices/ID/PZchZFPBnPlog5kS1miM'),
    eleven('A4AyGcPAjb1pHgflyZZp', 'Ritsuto (männlich, Anime)', 'database/workspace/cda515cc56d4408fbffd3f464fc33f4f/voices/ID/Fxw3m7egebTQzEoB6lXz'),
    eleven('EkK6wL8GaH8IgBZTTDGJ', 'Akari (weiblich, hell)', 'database/user/sr4G3WrV9ZUxolLp6DcoonlvygT2/voices/ID/uKk141GbaNFQ0UHunPNG'),
    eleven('8kgj5469z1URcH4MB2G4', 'Sakuya (weiblich, fröhlich)', 'database/workspace/cda515cc56d4408fbffd3f464fc33f4f/voices/ID/LG30eNmjJFN8sYiEJsRH'),
    qwen('qwen-audio-3.1-tts-flash-nagi_ja', 'Nagi'),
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
  ES: { name: 'Spanien', sprache: 'es', stimmen: [
    eleven('851ejYcv2BoNPjrkw93G', 'Tony (männlich, schnell)', 'database/workspace/b5c4f969e1da4fb486d397da3b739fe4/voices/ID/vrPkU7jIK692UjHarykV'),
    eleven('D7dkYvH17OKLgp4SLulf', 'Martin Osborne (männlich, energisch)', 'custom/voices/ID/Fi93KkolvadvCJVGsgqE'),
    eleven('7QQzpAyzlKTVrRzQJmTE', 'Dani (männlich, dynamisch)', 'database/workspace/519a25545582420c91a38d970b9e73d6/voices/ID/FXHYsdSLVYvp0GHMgTjR'),
    eleven('Nh2zY9kknu6z4pZy6FhD', 'David Martin (männlich, selbstsicher)', 'database/user/8RYUsFHsalUXjwVG0LjhNwH1j022/voices/ID/5VD3I67SoLbajJEbw7rH'),
    eleven('h2cd3gvcqTp3m65Dysk7', 'Carolina Ruiz (weiblich, klar)', 'database/workspace/0a827733c0974887817bc85481951f95/voices/ID/DvNPwmY8u2WKmyXeN8yh'),
    eleven('gD1IexrzCvsXPHUuT0s3', 'Sara Martin (weiblich, jung)', 'database/user/8RYUsFHsalUXjwVG0LjhNwH1j022/voices/ID/WY67NpfVmhHjAnNNZpY9'),
    qwen('qwen-audio-3.1-tts-flash-albor_es', 'Albor'),
  ] },
  IT: { name: 'Italien', sprache: 'it', stimmen: [
    eleven('uScy1bXtKz8vPzfdFsFw', 'Antonio Farina (männlich, ausdrucksstark)', 'database/workspace/9f5219a8b69545c7a5f2948bc2e9e0ef/voices/ID/47ebOC48i0yjLSUNx1FL'),
    eleven('t3hJ92dgZhDVtsff084B', 'Chris Basetta (männlich, fröhlich)', 'database/user/ziip9kMrVTVuk4QStOKUWqbvNpn1/voices/ID/459cLRSqwtDinVzuyBzv'),
    eleven('4rEuITj71dyaW4uh9kVL', 'Aaron (männlich, Werbung)', 'custom/voices/ID/7o537Y87toFZ2lF2qjOE'),
    eleven('W71zT1VwIFFx3mMGH2uZ', 'MarcoTrox (männlich, warm)', 'database/workspace/9f5219a8b69545c7a5f2948bc2e9e0ef/voices/ID/noIpH6wvxnJ00Ht5p96L'),
    eleven('fQmr8dTaOQq116mo2X7F', 'Samanta (weiblich, tief)', 'database/workspace/f5cf7717b1b243c68376b06b4096e065/voices/ID/ohr3Oy4QHzzrbwm1BcEi'),
    eleven('3DPhHWXDY263XJ1d2EPN', 'Linda Fiore (weiblich, fröhlich)', 'custom/voices/ID/YcN8v5oIOX09iQfWoPXH'),
    qwen('qwen-audio-3.1-tts-flash-rugiada_it', 'Rugiada'),
  ] },
  FR: { name: 'Frankreich', sprache: 'fr', stimmen: [
    eleven('qlfxsYlCv09qu8y6PkmY', 'Eric (männlich, energisch)', 'database/user/IDjAiYAPz8WIBA9QLchInFTST2K2/voices/ID/IUx8b3i3dkhJvQekActS'),
    eleven('5Qfm4RqcAer0xoyWtoHC', 'Maxime (männlich, jung)', '5ZLt0Hmg2VRLLnemw1a6hS3wns93/voices/ID/77822fe9-c70b-4902-80b8-b5a77baac8c6'),
    eleven('AmMsHJaCw4BtwV3KoUXF', 'Nicolas Petit (männlich, überzeugend)', 'database/workspace/6e0a5e48523a4ace847294f69a35dad4/voices/ID/ZbTESeOraWjGeT4n62PH'),
    eleven('aQROLel5sQbj1vuIVi6B', 'Nicolas (männlich, Erzähler)', 'database/workspace/7593eab373974d1db7d45255c5986d46/voices/ID/shwzqRrR51OISZWUl7EN'),
    eleven('t8BrjWUT5Z23DLLBzbuY', 'Sarah (weiblich, ausdrucksstark)', 'database/user/NnZ1eXhNpTYqF1jmlswPUrr9U4v2/voices/ID/Li9DboPs3GZTOiCSBXL4'),
    eleven('McVZB9hVxVSk3Equu8EH', 'Audrey (weiblich, Werbung)', 'custom/voices/ID/fQOpiFrrNtzg6dglRCvf'),
    qwen('qwen-audio-3.1-tts-flash-aube_fr', 'Aube'),
  ] },
  PL: { name: 'Polen', sprache: 'pl', stimmen: [
    eleven('04BD7Fenyf9Ysq983wrd', 'Oscar (männlich, energisch)', 'database/workspace/778c801808954febb4658999a2e50d6a/voices/ID/o6kbhMWiExX2dpxiti1X'),
    eleven('o2xdfKUpc1Bwq7RchZuW', 'Piotr (männlich, Erzähler)', 'database/user/WREaahKO7NZBbjp6DTUFGPrnqHD3/voices/ID/FVTB9TXCDzUSEKDPzIvD'),
    eleven('4vbMkg7ssABMdO4dMh9i', 'James (männlich, tief)', 'database/user/mfAaY90Cy8dcreuMNukdK4Ff3rV2/voices/ID/BVW6Tyr8CtYPbOQgmuAv'),
    eleven('H0Es1EyjnIrTdY0BEF0V', 'Maciek (männlich, Werbung)', 'custom/voices/ID/2YyZoZ4a5FJkVfiAzvMi'),
    eleven('fEfGdiGJK4l3imI70mtC', 'Magdalena (weiblich, lebhaft)', 'database/user/YlIj2XeXrsQMcg7bgHoRSZCzRcu2/voices/ID/d1wVjDLtDVKV7IjkQ9VE'),
    eleven('NOWYzprzTwfZQqU76pBX', 'Aleksandra (weiblich, warm)', 'database/user/8H2NT9CToBZjdE5NUki1WkETT3c2/voices/ID/zFg3oDaf4RMUqDE0vcVg'),
    qwen('qwen-audio-3.1-tts-flash-zorza_pl', 'Zorza'),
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
export const SPRACHEN = { th: 'Thailändisch', id: 'Indonesisch', vi: 'Vietnamesisch', ms: 'Malaiisch', fil: 'Filipino', es: 'Spanisch', pt: 'Portugiesisch', ja: 'Japanisch', it: 'Italienisch', fr: 'Französisch', pl: 'Polnisch', en: 'Englisch', de: 'Deutsch' };
