# Cvećara Mogli

## Otvaranje na ovom računaru

Pokreni **Pokreni Mogli.cmd** dvoklikom iz foldera SAJT. Ako server već radi, možeš odmah da otvoriš [prodavnicu](http://127.0.0.1:3417/) ili [administraciju](http://127.0.0.1:3417/admin). U drugim slučajevima ostavi prozor servera otvoren. Lokalni sajt je dostupan samo na ovom računaru. Otvaranje fajla index.html direktno ne pokreće prodavnicu.

Prvi put otvori **Administraciju** na ovom računaru i izaberi lozinku dužine najmanje 12 znakova. Sačuvaj je na sigurnom mestu. Kasnije je menjaš u kartici **Lozinka**. Posle osam sati potrebno je ponovno prijavljivanje.

## Priprema ponude

1. U panelu otvori **Podaci cvećare**. Unesi ulicu i broj, radno vreme, telefon, e-mail i Instagram. Za WhatsApp i Viber unesi brojeve sa pozivnim brojem. Njihova dugmad se pojavljuju posle čuvanja. Prazna polja se preskaču. Ovde se takođe menja priča na stranici O nama.
2. Upiši cenu dostave u dinarima. Prazno polje znači da se iznos dostave ugovara telefonom, a 0 znači besplatnu dostavu. Preuzimanje u cvećari je besplatno. U polje za uplatu unesi samo javne instrukcije za plaćanje. Ako ga ostaviš praznim, kupca upućujemo da sačeka instrukcije uz potvrdu.
3. U **Proizvodima** su primeri sa probnim nazivima, opisima i cenama. Klikni na proizvod da ga izmeniš. Podesi kategoriju, dostupnost, mogućnost personalizacije i za koje poruke se preporučuje. Za akciju unesi prethodnu višu cenu. Za drugu veličinu unesi posebnu cenu velike verzije. Nedostupan proizvod ostaje vidljiv, a skriveni postoji samo u panelu. Slike mogu biti JPG, PNG ili WebP do 6 MB.
4. Cvetni aranžmani obuhvataju i poklon-korpe. U odeljku „Sastavi par“ kupac bira raspoloživ cvetni aranžman i aranžman od sveća. Za bebe i venčanja za sada je pripremljen upit po meri. Kada dodaš proizvode u te kategorije, odmah se pojavljuju na odgovarajućoj stranici.
5. Isprobaj kupovinu sa izmišljenim podacima. U panelu otvori **Porudžbine** ili **Upiti**, klikni na zapis, izaberi status i sačuvaj. Klik na **Osveži** prikazuje nove zahteve. Kupcu potvrđuješ dogovor telefonom. Uplate proveravaš ručno, a oznaku „Plaćeno“ uključuješ po prijemu novca.
6. Proveri kontakt podatke i cene pre isključivanja opcije **Probna prodavnica**. Ranije probe ostaju obeležene. Isključivanje probnog režima samo menja način rada prodavnice. Za javnu dostupnost potreban je hosting.

## Načini poručivanja

- Porudžbine i upiti poslati kroz obrasce čuvaju se u panelu. Obaveštenja preko SMS-a ili e-maila nisu povezana.
- WhatsApp otvara nacrt sa izborom artikala. Za Viber kupac kopira izbor u poruku i otvara razgovor. Kupac sam šalje poruku u aplikaciji. Dogovori zaključeni u tim aplikacijama ne prave automatski zapis u panelu.
- Personalizacija se upisuje kao želja i usaglašava pre izrade. Posebnu cenu veće veličine prodavnica obračunava unapred. Sajt ne izvršava bankarske transakcije.

## Fajlovi i pokretanje

Koristi se Node.js 24 ili noviji i ugrađeni SQLite. Nisu potrebni dodatni paketi. Iz glavnog foldera pokretanje je `node server.mjs`, a testovi su `node --test tests/server.test.mjs`. Test koristi posebnu privremenu bazu. Lokalna adresa je 127.0.0.1, port 3417.

- **data** sadrži bazu, podatke za pristup i otpremljene slike. Za rezervnu kopiju zaustavi server i sačuvaj ceo folder na zaštićenom mestu. Baza sadrži lične podatke kupaca. Nemoj objavljivati ovaj folder kao statički sadržaj.
- **public** sadrži izgled i skripte sajta. U public/media nalaze se kopije vaših sedam fotografija, logo i ilustrativna fotografija božura napravljena za izlog. Za promenu slika izloga koriste se fajlovi bozuri.jpg i masna.jpg. Promena slike artikla u panelu ne menja fotografije izloga.
- **seed.mjs** služi samo za početno popunjavanje prazne baze. Izmene postojeće ponude rade se u panelu.

## Pre javne objave

Za javni rad potrebni su server sa Node.js, trajno skladište, domen i HTTPS. Pokrenuti jednu instancu aplikacije, podesiti HOST i PORT, sačuvati originalno Host zaglavlje na posredničkom serveru i postaviti MOGLI_DATA na trajnu privatnu lokaciju. Za novu bazu van lokalnog računara početnu lozinku postaviti preko tajne MOGLI_ADMIN_PASSWORD pri prvom pokretanju. Ukloniti tu promenljivu posle inicijalizacije. Prenos testne baze prenosi i testne zapise. Pre javne prodaje dopuniti podatke o prodavcu, uslove kupovine, dostave i obrade podataka, proveriti prava za fotografije i isprobati oba kanala za poruke na telefonu.
