# Sude Güngör · Software Engineering Portfolio

[![Live Portfolio](https://img.shields.io/badge/Live_Portfolio-Visit_Website-7C3AED?style=for-the-badge&logo=netlify&logoColor=white)](https://sudegungor.netlify.app)

[![Portfolio Preview](./portfolio-preview.png)](https://sudegungor.netlify.app)

## About

My personal portfolio brings together selected projects in web development, mobile applications, backend systems, and cybersecurity.

I built this website to present my technical background, development experience, and the projects I have worked on. The interface is in Turkish and combines interactive 3D elements, project galleries, and a responsive layout.

**Live website:** [sudegungor.netlify.app](https://sudegungor.netlify.app)

## Tech Stack

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=flat-square&logo=gsap&logoColor=black)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white)

The website is built with Next.js App Router, React, and TypeScript. Three.js and React Three Fiber handle the 3D elements, while GSAP is used for animations and scroll-based interactions.

## Features

- Interactive 3D companion with cursor tracking and facial animations
- Scroll-driven animations and section transitions
- Dark and light theme support
- Responsive layouts for desktop, tablet, and mobile
- Project galleries and detailed case studies
- Professional experience and education timeline
- Downloadable CV and contact links
- Reduced motion support and WebGL fallback
- SEO metadata, sitemap, and social sharing previews

## Featured Projects

### VELMORA

A mobile e-commerce demonstration built with Flutter, accompanied by a Next.js administration panel.

The project explores product browsing, product variants, shopping cart management, favorites, and customer account flows.

**Technologies:** Flutter, Dart, Supabase, PostgreSQL, Next.js

### RandevuPro

A web-based appointment management application designed for service-oriented businesses.

It provides separate interfaces for customers, business owners, and employees, covering appointment scheduling and business management.

**Technologies:** Python, Flask, PostgreSQL

[View repository](https://github.com/sudenurgungor/RandevuPro-Showcase)

### CyberPulse

My software engineering graduation project, focused on network intrusion detection and prevention.

The system monitors network traffic, detects suspicious activity, and presents security events through a web-based monitoring dashboard.

**Technologies:** Python, Scapy, Flask, PostgreSQL, Linux, iptables

[View repository](https://github.com/sudenurgungor/CyberPulse)

## Additional Work

| Project | Description |
| --- | --- |
| BELFORTİ EYEWEAR | Eyewear product showcase and collection website |
| AUREVA REAL ESTATE | Real estate website concept developed with WordPress |
| EMBER BURGER | Interactive digital menu demonstration |

## Getting Started

### Requirements

- Node.js 24
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/sudenurgungor/portfolio.git
cd portfolio
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Code Quality

Run the following checks before publishing changes:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

To preview the production build:

```bash
npm run start
```

## Deployment

The website is hosted on Netlify and configured for automatic deployment from the `main` branch.

| Setting | Value |
| --- | --- |
| Framework | Next.js |
| Production branch | `main` |
| Build command | `npm run build` |
| Publish directory | `.next` |

Netlify's Next.js adapter handles the App Router and image optimization.

The canonical URL, sitemap, and social image URLs use Netlify's primary `URL` by default. Set `SITE_URL` in the build environment when using a different production HTTPS origin.

Deploy previews and builds without a valid site URL are marked `noindex`.

[Netlify Next.js documentation](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)

## Contact

I'm open to software engineering opportunities, freelance projects, and professional collaborations.

- **Portfolio:** [sudegungor.netlify.app](https://sudegungor.netlify.app)
- **GitHub:** [sudenurgungor](https://github.com/sudenurgungor)
- **LinkedIn:** [Sude Güngör](https://www.linkedin.com/in/sudengungor/)

---

Designed and developed by Sude Güngör.
