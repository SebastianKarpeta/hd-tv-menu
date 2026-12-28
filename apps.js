// The doors, from left to right. `id` = the app on the TV and `app` = its full name (the installed app needs that one), `find` = the app with this name, `module` = a TizenBrew module, `url` = a page for the browser of the TV.
var APPS = [
  { name: 'YouTube', command: 'youtube', color: '#ff4d5e', hero: 'bit', module: '@foxreis/tizentube', id: '111299001912', lines: ['Reklamy? Jakie reklamy?', 'Tylko jeden filmik. Obiecuję!'] },
  { name: 'HBO Max', command: 'hbo-max', color: '#a67bff', hero: 'mona', id: '3202301029760', app: '5b8c3eb16b.BeamCTVDev', lines: ['Lekcje odrobione? To można oglądać.', 'Jeden odcinek i spać!'] },
  { name: 'Netflix', command: 'netflix', color: '#ff3b3b', hero: 'seb', id: '3201907018807', app: 'org.tizen.netflix-app', lines: ['To nie ja zjadłem popcorn. To wiatr.', 'Znam zakończenie. Powiedzieć?'] },
  { name: 'Player', command: 'player', color: '#ff8a3d', hero: 'beti', id: '3201508004642', find: 'player', lines: ['Plejer? Pleyer? Player!', 'W napisach nie ma literówek. Sprawdziłam.'] },
  { name: 'CDA', command: 'cda.pl', color: '#e8e8f5', hero: 'uncle', url: 'https://www.cda.pl/', lines: ['Policzyłem tu filmy. Jeszcze nie skończyłem.', 'Kursorem trzeba dobrze celować!'] },
  { name: 'Disney+', command: 'disney', color: '#4fa3ff', hero: 'ala', id: '3201901017640', app: 'MCmYXNxgcu.DisneyPlus', lines: ['Tu mieszkają inne księżniczki!', 'Czekałam na ten film cały dzień!'] },
  { name: 'Prime Video', command: 'prime', color: '#38c6f4', hero: 'artur', id: '3201910019365', app: 'org.tizen.primevideo', lines: ['Gdzie jest pilot? Gdzie jest mój klucz?', 'Tu coś stuka. A nie, to film.'] },
  { name: 'Spotify', command: 'spotify', color: '#3ddc78', hero: 'tommy', id: '3201606009684', app: 'rJeHak5zRg.Spotify', lines: ['Głośniej! Fryzura wytrzyma.', 'Mam prąd we włosach i rytm w nogach.'] }
]
