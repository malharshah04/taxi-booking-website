# Your Taxi: Taxi Booking Website

A taxi website for Mumbai. Pick two places on the map and a black and yellow taxi drives between them while the meter runs. Then choose a car by its ceiling and book it.

## Features

- **A map that works out the trip.** 18 places and the roads between them, drawn in code. The page finds the shortest way and counts the distance and fare as the taxi drives.
- **The back seat.** Every Mumbai taxi has its own patterned roof. Pick Economy, Standard or Lux and the ceiling, seats and fare change.
- **Booking.** Date, time, adults and children, with the seats in each car respected.
- **Your rides.** Bookings are kept in your own browser and can be cancelled.
- **Email.** With PHP set up, bookings and messages arrive in your inbox.
- **For everyone.** Works on phones, with the keyboard, and with reduced motion switched on.

## How it works

```mermaid
flowchart TD
    V[Visitor picks two places] --> M[Map finds the shortest way]
    M --> F[Meter counts distance and fare]
    C[Visitor picks a ceiling] --> F
    F --> B[Booking form]
    B --> R[Your rides, saved in the browser]
    B --> P[api/book.php]
    T[Message form] --> Q[api/message.php]
    P --> E[Email to you]
    Q --> E
    K[api/config.php: your addresses] --> P
    K --> Q
```

## Libraries

None. It is plain HTML, CSS, JavaScript and PHP, and there is nothing to install. The fonts are Bungee and Hind, both inside `fonts/`.

## Start the project

```bash
git clone https://github.com/malharshah04/taxi-booking-website.git
cd taxi-booking-website
php -S localhost:8000
```

Open http://localhost:8000. No PHP? `python -m http.server 8000` also works, but the forms can't send email. Opening `index.html` by double-clicking won't work, because browsers block JavaScript modules from files.

## What to put where

| To do this | Change this |
| :-- | :-- |
| Receive the emails | Copy `api/config.example.php` to `api/config.php` and put in your two addresses |
| Change fares, seats or cars | `CARS` in `js/data.js` |
| Add a place or a road | `PLACES` and `ROADS` in `js/data.js` |
| Change the services | `SERVICES` in `js/data.js` |
| Draw a new ceiling | `js/ceilings.js` |
| Change colours | The first lines of `css/style.css` |

`api/config.php` is in `.gitignore`, so your addresses are not uploaded. PHP's `mail()` needs a mail server. Most web hosts have one. On your own computer, set one up in `php.ini` under `[mail function]`.

There is no database and no login. Rides are stored only in the visitor's browser.

## Safety

- Emails can only go to the address in your settings. A visitor can't choose the receiver.
- Every field is checked again in PHP, and line breaks are removed so nothing can be added to the email's headers.
- Each visitor can send five messages in ten minutes.

## Credits

**Designed and built by [Malhar Shah](https://github.com/malharshah04).**

Fonts: [Bungee](https://github.com/djrrb/Bungee) and [Hind](https://github.com/itfoundry/hind), both under the SIL Open Font License. Fares and distances are samples, not official rates.

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
