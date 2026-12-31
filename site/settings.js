// Settings of the site: name, address, legal notice, rating counter.
window.PORTAL = {
  name: 'Levelnado',
  age: '10-12',
  submitUrl: '', // Repository for submitted games: enter 'https://github.com/NicoMittenzwey/levelnado' as soon as submissions should open. .github/ISSUE_TEMPLATE/game.yml has to be in it
  address: 'https://levelnado.com/', // public web address for the QR code; empty = the address the page is currently running at
  provider: { name: 'Nico Mittenzwey', street: 'An der Schachtbahn 7', place: '04420 Markranstädt', email: 'nico@levelnado.com', phone: '' }, // for the legal notice and privacy policy; the phone number is optional
  host: 'ovh', // ovh, github or cloudflare, shown in the privacy policy
  counter: 'ratings.php', // address of the rating counter; empty = send nothing. ratings.php runs on the same web hosting
};
