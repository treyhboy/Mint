/**
 * @summary server use passport express mysql sequelize socket.io
 */
const express = require('express');

const app = express();
const config = require('./config/config');
const bp = require('body-parser');
const passport = require('passport');
const session = require('express-session');
const { user } = require('./db');
const Investment = require('./db').investment;
const spending = require('./db').spendings;
const { reminder } = require('./db');
const response = require('./utils-module/response');
const GoogleStrategy = require('passport-google-oauth').OAuth2Strategy;

// Use the GoogleStrategy within Passport.
//   Strategies in Passport require a `verify` function, which accept
//   credentials (in this case, an accessToken, refreshToken, and Google
//   profile), and invoke a callback with a user object.
if (config.google.enabled) {
passport.use(new GoogleStrategy({
        clientID: config.google.clientID,
        clientSecret: config.google.clientSecret,
        callbackURL: config.google.callbackURL
},
    function (accessToken, refreshToken, profile, done) {
            const profileEmail = Array.isArray(profile.emails) && profile.emails.length > 0 ? profile.emails[0].value : null;
            if (!profileEmail) return done(new Error('Google profile email missing'), null);
            user.findOne({ 'email': profileEmail }).then(user => {

            if (!user) {

                let newUser = {
                    username: profile.displayName,
                        email: profileEmail,
                };

                // Creating a new user if not exist
                user.create(newUser).then(user => {
                    return done(null, user);
                }).catch(error => {
                    return done(error, null);
                });
            }
            else {
                return done(null, user);
            }
        });
    }
));
}

// To locate the config folder by default it searches for .env here it is .env.example

// Sample ENV properties are loaded here in reallife scenario this would be populated by the environment property of machine running the app server

// dotenv loaded in config/config.js

app.use('/', express.static(config.staticDir));
app.use(bp.urlencoded({ extended: true }));
app.use(bp.json());

app.use(
    session({ secret: 'keyboard cat', resave: true, saveUninitialized: true })
); // session secret

// Passport Authentication Implementation

require('./config/passport.js');

app.use(passport.initialize());

app.use(passport.session()); // persistent login sessions

// Sign up Implementation

app.post('/signup', (req, res, next) => {
    passport.authenticate('local-signup', function (err, user, info) {
        if (err) {
            return response.responseWriter(res, 500, info);
        }
        if (!user) {
            return response.responseWriter(res, 400, info);
        }

        return response.responseWriter(res, 200, user);
    })(req, res, next);
});

// Login value is sent to

// Basic request body validators
function isValidEmail(value) {
    return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
function isValidPassword(value) {
    return typeof value === 'string' && value.length >= 6;
}
function isValidMobile(value) {
    return /^[0-9]{7,15}$/.test(String(value || ''));
}

function deriveUsernameFromEmail(email) {
    if (typeof email !== 'string') return null;
    const at = email.indexOf('@');
    return at > 0 ? email.substring(0, at) : null;
}

function normalizeEmail(email) {
    return typeof email === 'string' ? email.trim().toLowerCase() : email;
}

const COMMON_EMAIL_DOMAINS = [
    'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com',
    'proton.me', 'protonmail.com', 'yandex.com', 'aol.com', 'live.com'
];

function levenshtein(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            );
        }
    }
    return dp[m][n];
}

function suggestEmailFix(email) {
    if (typeof email !== 'string') return null;
    const at = email.lastIndexOf('@');
    if (at < 1 || at === email.length - 1) return null;
    const local = email.slice(0, at);
    const domain = email.slice(at + 1);
    let best = null;
    let bestDist = Infinity;
    for (const d of COMMON_EMAIL_DOMAINS) {
        const dist = levenshtein(domain, d);
        if (dist < bestDist) {
            bestDist = dist;
            best = d;
        }
    }
    if (best && bestDist <= 1 && best !== domain) {
        return `${local}@${best}`;
    }
    return null;
}

function validateSignup(req, res, next) {
    req.body = req.body || {};
    req.body.email = normalizeEmail(req.body.email);
    const { email, password, mobile, firstname, lastname } = req.body;
    if (!isValidEmail(email)) {
        return response.responseWriter(res, 400, { message: 'Invalid email' });
    }
    const suggestion = suggestEmailFix(email);
    if (suggestion) {
        return response.responseWriter(res, 400, { message: `Invalid email domain. Did you mean ${suggestion}?` });
    }
    if (!isValidPassword(password)) {
        return response.responseWriter(res, 400, { message: 'Password must be at least 6 characters' });
    }
    if (!isNonEmptyString(firstname)) {
        return response.responseWriter(res, 400, { message: 'First name is required' });
    }
    if (!isNonEmptyString(lastname)) {
        return response.responseWriter(res, 400, { message: 'Last name is required' });
    }
    if (!isValidMobile(mobile)) {
        return response.responseWriter(res, 400, { message: 'Invalid mobile number' });
    }
    if (!isNonEmptyString(req.body.username)) {
        const derived = deriveUsernameFromEmail(email);
        if (derived) {
            req.body.username = derived;
        } else {
            return response.responseWriter(res, 400, { message: 'Username is required' });
        }
    }
    next();
}

function validateLogin(req, res, next) {
    req.body = req.body || {};
    req.body.email = normalizeEmail(req.body.email);
    const { email, password } = req.body;
    if (!isValidEmail(email)) {
        return response.responseWriter(res, 400, { message: 'Invalid email' });
    }
    const suggestion = suggestEmailFix(email);
    if (suggestion) {
        return response.responseWriter(res, 400, { message: `Invalid email domain. Did you mean ${suggestion}?` });
    }
    if (!isValidPassword(password)) {
        return response.responseWriter(res, 400, { message: 'Password must be at least 6 characters' });
    }
    next();
}

app.post('/signup', validateSignup, (req, res, next) => {
    passport.authenticate('local-signup', function (err, user, info) {
        if (err) {
            return response.responseWriter(res, 500, info || { message: 'Internal error' });
        }
        if (!user) {
            return response.responseWriter(res, 400, info || { message: 'Signup failed' });
        }

        return response.responseWriter(res, 200, user);
    })(req, res, next);
});

app.post('/login', validateLogin, (req, res, next) => {
    passport.authenticate('local-signin', function (err, user, info) {
        if (err) {
            return response.responseWriter(res, 500, info || { message: 'Internal error' });
        }
        if (!user) {
            return response.responseWriter(res, 400, info || { message: 'Invalid credentials' });
        }

        return response.responseWriter(res, 200, user);
    })(req, res, next);
});

// GET /auth/google
//   Use passport.authenticate() as route middleware to authenticate the
//   request.  The first step in Google authentication will involve
//   redirecting the user to google.com.  After authorization, Google
//   will redirect the user back to this application at /auth/google/callback
if (config.google.enabled) {
    app.get(['/google', '/auth/google'], (req, res, next) => {
    passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});
}

// GET /auth/google/callback
//   Use passport.authenticate() as route middleware to authenticate the
//   request.  If authentication fails, the user will be redirected back to the
//   login page.  Otherwise, the primary route function function will be called,
//   which, in this example, will redirect the user to the home page.
if (config.google.enabled) {
    app.get(['/google/callback', '/auth/google/callback'], (req, res, next) => {
    passport.authenticate('google', { failureRedirect: '/login' })(req, res, next)
},
    function (req, res) {
            res.redirect('/main.html');
    });
}

app.use('/', require('./routes/index'));

// Health check and default redirect for launch issues
app.get('/health', (req, res) => res.status(200).send({ status: 'ok' }));
app.get('/', (req, res) => res.redirect('/index.html'));

const server = app.listen(config.port, function () {
    console.log(`Server started on http://localhost:${config.port}`);
});

module.exports = { app, server };
