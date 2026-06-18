# Kento Corin Solutions Website

A compact, accessible website for Kento Corin Solutions built with Material Design 3 principles.

## Live site

- <https://kentocorinsolutions.com.au>
- <https://www.kentocorinsolutions.com.au>

## Project structure

```
.
├── assets/              # Logo and image assets
├── index.html           # Main page
├── style.css            # Compact MD3 styles
├── script.js            # Mobile menu, form, video placeholder
├── server.js            # Express server and inquiry API
├── package.json         # Node dependencies
└── .env.example         # Example environment variables
```

## Development

```bash
npm install
npm start
```

Copy `.env.example` to `.env` and fill in your SMTP details to test the inquiry form.

## Deploy on commit

The project is stored in a central Git repository on the droplet at:

```
root@209.38.85.2:/srv/git/kcs-website.git
```

Pushing to this repository automatically deploys to `/var/www/html/kcs` and restarts the `kcs-web` PM2 process.

### Add the remote

```bash
git remote add production root@209.38.85.2:/srv/git/kcs-website.git
```

### Deploy

```bash
git push production master
```

The `post-receive` hook on the server will:

1. Check out the latest code to `/var/www/html/kcs`
2. Run `npm install --production` if `package.json` changed
3. Restart the `kcs-web` PM2 process

## Design notes

- Uses Material Design 3 with a compact density (less padding than standard MD3).
- Targets older users with larger type, clear labels, high contrast, and 44px+ touch targets.
- Emojis replaced with Material Symbols icons.
- Includes a placeholder section for a personal introduction video.
