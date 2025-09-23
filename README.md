# Mint

[![Mint tests Status](https://github.com/treyhboy/Mint/workflows/Mint%20tests/badge.svg)](https://github.com/treyhboy/Mint/actions)

A barebones Node.js app using [Express 4](http://expressjs.com/).

## Running Locally

Pull down repository

```sh
git clone https://github.com/treyhboy/Mint.git # or clone your own fork
cd Mint
```

Make sure you have [Node.js](http://nodejs.org/) and [MySQL](https://dev.mysql.com/downloads/mysql/) installed.

```sh
npm install
npm start
```

You can also use Docker to run the app. This will remove the requirement of MySQL installed on your local machine and will run MySQL in a Docker container.

```sh
docker-compose up -d
```

Your app should now be running on [localhost:3100](http://localhost:3100/). A health check is available at `/health`.

### Environment configuration

Create a `.env` file (or use `.env.example`) with at least:

```
PORT=3100
DB_HOST=localhost
DB_USERNAME=root
DB_PASSWORD=yourpassword
DB_DATABASE=mint
PRIVATE_KEY=change-me
# Optional Google OAuth
# GOOGLE_CLIENT_ID=
# GOOGLE_CLIENT_SECRET=
# GOOGLE_CALLBACK_URL=http://localhost:3100/auth/google/callback
```

If Google OAuth variables are not provided, Google login routes are disabled.

## Screenshots from the app

### About Page

![about](Screenshots/about.png)

### Login Page

![login](Screenshots/login.png)

### Main Page

![main](Screenshots/main.png)

### Working Page

![working page](Screenshots/working%20page.png)

## How it Works

Manage your money like never before!

We bring together everything from balances and bills to your credit score and more. It’s your financial life, in one place that’s easy to understand.

Mint tracks and categorizes your information. From your bank accounts and credit cards to retirement accounts and more -we’ll crunch the numbers as they happen, so you know where you stand.

It’s free and easy to get started, and we connect to almost every Indian financial institution connected to the internet. In just minutes, you’ll see where your money is going and get ideas on how to stretch it farther.

## Contribution

Some UI improvements and additional tests are welcome. See open issues.
