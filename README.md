# Your Taxi: Taxi Booking Website

A taxi booking website with pages for the home screen, about, cars, services, contact and login.

## How it works

```mermaid
flowchart TD
    H[Home: index.html] --> B[Booking form]
    H --> A[About: index-1.html]
    H --> C[Cars: index-2.html]
    H --> S[Services: index-3.html]
    H --> T[Contact: index-4.html]
    L[Login: login.html] --> H
    B --> P[booking.php sends an email]
    T --> M[MailHandler.php sends an email]
```

## Libraries

All are included in the repository, so there is nothing to install.

| Library | Used for |
| :-- | :-- |
| jQuery, jQuery UI | Page behaviour and the date picker |
| Camera | Home page slideshow |
| Owl Carousel | Sliding content |
| Superfish | Menus |
| TouchTouch | Photo gallery |
| Font Awesome | Icons |

## Start the project

```bash
git clone https://github.com/malharshah04/semester-1-mini-project.git
cd semester-1-mini-project
```

Open `index.html` in your browser. That is enough to see every page.

**To send the forms,** you also need PHP and a mail server. With PHP installed, run `php -S localhost:8000` in the folder and open http://localhost:8000. Then add your mail server's details in `bat/MailHandler.php`. Don't commit your password.

| In `bat/MailHandler.php` | What to put |
| :-- | :-- |
| `$host` | Your mail server, such as `smtp.gmail.com` |
| `$port` | Usually `587` |
| `$username` | Your email address |
| `$password` | Your mail password or app password |

The login page is a design only: it doesn't check passwords, and there is no database.

## Credits

Built on a website template by TemplateMonster.

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
