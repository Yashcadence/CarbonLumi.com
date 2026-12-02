# Carbon Footprint Calculator

A website that estimates a person's yearly carbon footprint and compares it with their country, their continent and the world.

Live demo: https://github.com/Yashcadence/CarbonLumi.com

![Home page](docs/home.png)

## Features

- Home page with about us, a message from the creator and apps coming soon
- Calculator with food, travel, home and shopping questions (optional ones can be skipped)
- Heating or cooling question that depends on the home country
- Results in tonnes of CO2e per year, with a bar chart and a breakdown chart
- Contact page with our email address

![Calculator](docs/calculator.png)

## How the estimate works

Each answer is turned into kilograms of CO2e using simple emission factors listed at the top of `js/app.js`. Skipped questions add nothing. The result is shown in tonnes per year. Nothing you enter is stored.

## About the numbers

The averages in `js/data.js` come from Our World in Data and the Global Carbon Project and were reviewed on the date written at the top of that file. Published per-person figures are usually CO2 only, while this calculator also reflects other greenhouse gases through its food and goods factors, so the comparison is a guide, not an exact match. Emission factors and exchange rates are approximate.

## Run it locally

Open `index.html` in a browser. No build step is needed. Chart.js and the page font load from the internet.

## Run the tests

```
node --test tests/calculate.test.js tests/data.test.js
```
Needs Node 18 or newer. A GitHub Actions workflow runs the same tests, a JavaScript syntax check and a missing-file check on every push.

## Contact

Visitors email us directly. Set the address in `contact.html` (it appears in two places). A contact form is planned for version 2.

![Results](docs/results.png)

## Project structure

```
index.html, calculator.html, contact.html   the three pages
css/style.css                               all styling
js/data.js                                  country data and averages
js/app.js                                   questions, calculation and charts
js/contact.js                               contact form
tests/                                      unit tests
images/, docs/                              pictures and screenshots
```

## Version 2.0.0 (planned for January 2027)

- Footprint walking animation on the home page
- New page background
- Contact form

## Version 1.0.0 for Apple and Android (planned for March 2027)

- Includes all features and updates in Version 2.0.0 - Web.
- User Sign Up and Log In for footprint monitering.
- Regular notifications to keep footprint updated.
- Limited AI agent usage for tailored recommendations.
- In app donation function to keep the app free for every.

## Version 3 (planned for May 2027)

- Dedicated interface for firms and organizations to calculate footprint and regularly monitored by AI for a small annual fee (free in most cases).
- Individual users sign up and log in setup.
- Limited Monthly AI agent usage for user specific responce.
