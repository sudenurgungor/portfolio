# Sude Güngör · Software Engineering Portfolio

My personal portfolio presents selected work in web and mobile development, backend systems, and cybersecurity. The interface is in Turkish and includes project galleries, scroll-driven case studies, a professional timeline, and contact information.

## Featured work

- **VELMORA** combines a Flutter shopping demo with a Next.js administration panel.
- **RandevuPro** is a Flask appointment management application with separate customer, business owner, and employee views.
- **CyberPulse** is my graduation project, a network intrusion detection and prevention system with a web monitoring dashboard.

The additional work section features BELFORTİ EYEWEAR, AUREVA REAL ESTATE, and the EMBER BURGER digital menu demo.

## Built with

Next.js App Router, React, TypeScript, Tailwind CSS, GSAP, Three.js, and React Three Fiber. The site supports dark and light themes and reduced motion.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run the following checks before publishing changes.

```sh
npm run lint
npm run build
npx tsc --noEmit
```

Use `npm run start` to preview the production build.

## Netlify

Use `npm run build` as the build command and `.next` as the publish directory. Netlify's Next.js adapter handles the App Router and image optimization. [Netlify Next.js setup](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)

The canonical URL, sitemap, and social image URLs use Netlify's primary `URL` by default. Set `SITE_URL` in the build environment to use a different production HTTPS origin. Deploy previews and builds without a valid site URL are marked `noindex`.

## Contact

[GitHub](https://github.com/sudenurgungor) · [LinkedIn](https://www.linkedin.com/in/sudengungor/)
