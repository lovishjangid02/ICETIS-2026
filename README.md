# ICETIS 2026 — Official Conference Frontend

**International Conference on Emerging Technologies and Innovative Solutions (ICETIS 2026)**  
**Organised by:** Arya College of Engineering, Jaipur  
**Dates:** 22–23 December 2026  
**Venue:** Arya College of Engineering (Main Campus), SP-40, RIICO Industrial Area, Delhi Road, Kukas, Jaipur - 302028

---

## Project Structure

```text
ARYA COLLEGE SITE 2/
├── index.html
├── css/
│   ├── style.css         # Warm cream (#F7F3EB) & burnt orange (#C65D32) design system
│   ├── animations.css    # Keyframes, CTA sheen, fallback scroll reveals & reduced-motion rules
│   └── responsive.css    # Breakpoints for desktop, laptop, tablet, and mobile
├── js/
│   ├── lenis.min.js      # Smooth scrolling library
│   ├── main.js           # Lenis setup, WebGL2 warm mist shader, parallax & live countdown
│   ├── animations.js     # GSAP + ScrollTrigger choreography & timeline progress
│   └── interactions.js   # Sticky nav, active section tracking, committee filters, modals & form validation
├── assets/
│   └── images/
│       ├── arya-campus.jpg
│       ├── arya-college-logo.png
│       └── conference-auditorium.jpg
└── README.md
```

## Notes
- **Frontend Only:** No backend server, database, QR code, or payment gateway is included. Registration and Call for Paper modals perform client-side validation only and clearly mark external submission/registration link integration as pending.
- **Single Light Theme:** Built strictly with the Warm Cream (`#F7F3EB`, `#EFE7DA`, `#FFFCF6`) and Burnt Orange (`#C65D32`, `#DF8A5B`) palette, using `DM Sans` for headings and `Inter` for body text.
- **Content Verification Note:** Tracks, topics, important dates, registration fees, author guidelines, publication wording, and venue match the ICETIS 2026 specification. Because `ICETIS_2026 With Registration Link-1(1).pdf` was not present in the workspace, the 6 committee tiers were populated from the Arya College reference repository (`Arya-college-ICAIETSS`) and should be cross-checked against the official ICETIS 2026 PDF.
