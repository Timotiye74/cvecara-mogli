# Cvećara Mogli

Prodavnica cveća i cvetnih sveća u Novom Sadu. Kupci mogu da sastave poklon, dodaju posvetu i izaberu dostavu ili preuzimanje. Administratorski panel služi za uređivanje ponude i praćenje porudžbina i upita.

![Naslovna strana cvećare Mogli](Pregled/Naslovna.png)

## Pokretanje

Potreban je **Node.js 24 ili noviji**. Aplikacija koristi ugrađeni SQLite i ne zahteva dodatne pakete.

```sh
node server.mjs
```

Otvori [prodavnicu](http://127.0.0.1:3417/) i [administraciju](http://127.0.0.1:3417/admin). Pri prvom lokalnom pokretanju izaberi administratorsku lozinku. Početni katalog ima probne cene.

## Testiranje

```sh
node --test tests/server.test.mjs
```

Testovi koriste posebnu privremenu bazu. Privatni podaci o porudžbinama, nalozi i fotografije dodate kroz panel ostaju u lokalnom folderu `data/`, koji Git izostavlja.

## Objavljivanje prodavnice

Za rad prodavnice i panela potreban je Node.js server sa trajnim skladištem. U [uputstvu](UPUTSTVO.md) su detalji o podešavanju, rezervnim kopijama i pripremi za javni rad.
