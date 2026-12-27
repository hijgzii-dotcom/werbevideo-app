// Orte für die echte Landkarte in wahren Geschichten: englischer und deutscher Name, Länge und Breite in Grad, land = ganzes Land.
const roh = `Berlin|Berlin|13.4|52.52
Bremen|Bremen|8.8|53.08
Hamburg|Hamburg|10|53.55
Dresden|Dresden|13.74|51.05
Munich|München|11.58|48.14
Cologne|Köln|6.96|50.94
Nuremberg|Nürnberg|11.08|49.45
Vienna|Wien|16.37|48.21
London|London|-0.12|51.5
Dover|Dover|1.31|51.13
Coventry|Coventry|-1.51|52.41
Liverpool|Liverpool|-2.98|53.41
Glasgow|Glasgow|-4.25|55.86
Belfast|Belfast|-5.93|54.6
Plymouth|Plymouth|-4.14|50.37
Portsmouth|Portsmouth|-1.09|50.8
Edinburgh|Edinburgh|-3.19|55.95
Stuttgart|Stuttgart|9.18|48.78
Frankfurt|Frankfurt|8.68|50.11
Leipzig|Leipzig|12.37|51.34
Kiel|Kiel|10.13|54.32
Trieste|Triest|13.77|45.65
Milan|Mailand|9.19|45.46
Florence|Florenz|11.26|43.77
Bucharest|Bukarest|26.1|44.43
Sofia|Sofia|23.32|42.7
Sarajevo|Sarajevo|18.41|43.86
Riga|Riga|24.11|56.95
Vilnius|Wilna~Vilnius|25.28|54.69
Minsk|Minsk|27.56|53.9
Sevastopol|Sewastopol|33.52|44.6
Vladivostok|Wladiwostok|131.9|43.1
Wake Island|Wake|166.6|19.3
Bataan|Bataan|120.45|14.65
Rabaul|Rabaul|152.18|-4.2
Bangkok|Bangkok|100.5|13.75
Saigon|Saigon|106.7|10.78
Seoul|Seoul|126.98|37.57
Seattle|Seattle|-122.33|47.6
New Orleans|New Orleans|-90.07|29.95
Casablanca|Casablanca|-7.59|33.57
Algiers|Algier|3.06|36.75
Dublin|Dublin|-6.26|53.35
Paris|Paris|2.35|48.86
Normandy|Normandie|-0.6|49.35
Dunkirk|Dünkirchen|2.38|51.03
Calais|Calais|1.86|50.95
Marseille|Marseille|5.37|43.3
Verdun|Verdun|5.38|49.16
Bastogne|Bastogne|5.72|50
Arnhem|Arnheim|5.9|51.98
Amsterdam|Amsterdam|4.9|52.37
Rotterdam|Rotterdam|4.48|51.92
Brussels|Brüssel|4.35|50.85
Copenhagen|Kopenhagen|12.57|55.68
Oslo|Oslo|10.75|59.91
Narvik|Narvik|17.43|68.44
Stockholm|Stockholm|18.07|59.33
Helsinki|Helsinki|24.94|60.17
Leningrad|Leningrad|30.32|59.94
Moscow|Moskau|37.62|55.75
Stalingrad|Stalingrad|44.51|48.71
Kursk|Kursk|36.19|51.73
Kyiv~Kiev|Kiew|30.52|50.45
Odessa|Odessa|30.73|46.48
Warsaw|Warschau|21.01|52.23
Krakow|Krakau|19.94|50.06
Auschwitz|Auschwitz|19.18|50.03
Gdansk~Danzig|Danzig|18.65|54.35
Kaunas|Kaunas|23.9|54.9
Prague|Prag|14.42|50.08
Budapest|Budapest|19.04|47.5
Belgrade|Belgrad|20.46|44.8
Athens|Athen|23.73|37.98
Crete|Kreta|24.9|35.2
Rome|Rom|12.5|41.9
Monte Cassino|Monte Cassino|13.81|41.49
Naples|Neapel|14.27|40.85
Sicily|Sizilien|14|37.6
Malta|Malta|14.4|35.9
Madrid|Madrid|-3.7|40.42
Barcelona|Barcelona|2.17|41.39
Lisbon|Lissabon|-9.14|38.72
Gibraltar|Gibraltar|-5.35|36.14
Zurich|Zürich|8.54|47.37
Tunis|Tunis|10.18|36.8
Tobruk|Tobruk|23.96|32.08
El Alamein|El Alamein|28.95|30.83
Cairo|Kairo|31.24|30.04
Istanbul|Istanbul|28.98|41.01
Jerusalem|Jerusalem|35.21|31.77
Baghdad|Bagdad|44.37|33.31
Tehran|Teheran|51.39|35.69
Singapore|Singapur|103.82|1.35
Hong Kong|Hongkong|114.17|22.32
Shanghai|Shanghai|121.47|31.23
Nanjing~Nanking|Nanking|118.8|32.06
Manila|Manila|120.98|14.6
Lubang|Lubang|120.12|13.77
Guam|Guam|144.79|13.44
Saipan|Saipan|145.75|15.18
Midway|Midway|-177.37|28.21
Iwo Jima|Iwojima|141.32|24.78
Okinawa|Okinawa|127.8|26.4
Hiroshima|Hiroshima|132.46|34.39
Nagasaki|Nagasaki|129.88|32.75
Tokyo|Tokio|139.69|35.69
Guadalcanal|Guadalcanal|160|-9.6
Darwin|Darwin|130.84|-12.46
Sydney|Sydney|151.21|-33.87
Pearl Harbor|Pearl Harbor|-157.95|21.36
Honolulu|Honolulu|-157.86|21.31
San Francisco|San Francisco|-122.42|37.77
Los Angeles|Los Angeles|-118.24|34.05
Chicago|Chicago|-87.63|41.88
New York|New York|-74|40.71
Washington|Washington|-77.04|38.9
Boston|Boston|-71.06|42.36
Halifax|Halifax|-63.57|44.65
Vancouver|Vancouver|-123.12|49.28
Greenland|Grönland|-42|70|l
Iceland|Island|-18.6|64.9|l
Germany|Deutschland|10.3|51|l
England~Britain~United Kingdom|England~Großbritannien|-1.5|52.8|l
Scotland|Schottland|-4|56.8|l
Ireland|Irland|-8|53.2|l
France|Frankreich|2.4|46.8|l
Belgium|Belgien|4.7|50.6|l
Netherlands~Holland|Niederlande~Holland|5.4|52.2|l
Denmark|Dänemark|9.4|56|l
Norway|Norwegen|9|61.3|l
Sweden|Schweden|15.5|60.5|l
Finland|Finnland|26|63|l
Poland|Polen|19.3|52|l
Lithuania|Litauen|24|55.3|l
Russia~Soviet Union|Russland~Sowjetunion|42|56|l
Ukraine|Ukraine|31.5|49|l
Hungary|Ungarn|19.4|47.1|l
Austria|Österreich|14.2|47.6|l
Switzerland|Schweiz|8.2|46.8|l
Italy|Italien|12.6|42.8|l
Spain|Spanien|-3.6|40.2|l
Portugal|Portugal|-8.1|39.6|l
Greece|Griechenland|22|39.4|l
Turkey|Türkei|34.5|39|l
Egypt|Ägypten|29.8|26.8|l
Libya|Libyen|17.5|27|l
Iran|Iran|53.8|32.5|l
India|Indien|78.8|22.5|l
Burma|Birma|96|21|l
China|China|104|35|l
Vietnam|Vietnam|107.5|15.5|l
Korea|Korea|127.8|37|l
Japan|Japan|138|36.4|l
Philippines|Philippinen|122.3|12.6|l
Indonesia|Indonesien|114|-2.2|l
Australia|Australien|134|-25|l
Canada|Kanada|-102|56|l
United States~America|USA~Amerika|-98|39|l
Mexico|Mexiko|-102|23.8|l
Brazil|Brasilien|-52|-10|l
Argentina|Argentinien|-64.5|-34.5|l`;
const sauber = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const DOKU_ORTE = roh.split('\n').map(z => { const [e, d, lon, lat, l] = z.split('|'), namen = [...new Set([...e.split('~'), ...d.split('~')])]; return { en: e.split('~')[0], de: d.split('~')[0], lon: +lon, lat: +lat, land: !!l, re: new RegExp(`(?<![\\p{L}-])(?:${namen.map(sauber).join('|')})(?![\\p{L}-])`, 'u') }; });
// „island“ heißt auf Englisch Insel: Das Land zählt auf Deutsch nur groß und ohne englischen Satz drumherum
const eis = DOKU_ORTE.find(o => o.en === 'Iceland'); eis.re = /(?<!\p{L})(?:Iceland|(?:nach|auf|in|vor|von|aus) Island)(?!\p{L})/u;
