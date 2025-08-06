# TODO: Crypto Trading Bot in Node.js

Dit document beschrijft de stappen om de Python/Flask trading bot applicatie na te bouwen in een Node.js omgeving met Express.js.

## 1. Project Setup

- [ ] Initialiseer een nieuw Node.js project: `npm init -y`
- [ ] Installeer de benodigde dependencies:
    - `npm install express` (Web framework)
    - `npm install ccxt` (Voor interactie met crypto exchanges)
    - `npm install node-schedule` (Voor het periodiek ophalen van data, vergelijkbaar met APScheduler)
    - `npm install ejs` (Of een andere templating engine voor de HTML-weergave)
    - `npm install pandas-ta-node` (Of een vergelijkbare technische analyse bibliotheek voor Node.js)
    - `npm install plotly` (Voor het genereren van grafieken)

## 2. Backend Structuur

- [ ] Maak een `server.js` (of `index.js`) als hoofdbestand voor de Express-server.
- [ ] Zet een basis Express-server op die luistert op een poort (bv. 3000).
- [ ] Maak aparte mappen voor `strategies`, `core` en `views`.

## 3. Data Fetching & Simulatie Core

- [ ] Maak een `Simulation` class in een apart bestand (bv. `core/simulation.js`).
- [ ] Implementeer de `load_initial_data` methode met `ccxt` om historische data op te halen.
- [ ] Gebruik `node-schedule` om een `tick` functie elke minuut aan te roepen die de laatste candle ophaalt.
- [ ] Implementeer de `Bot` en `Strategy` classes in aparte bestanden.
- [ ] Vertaal de Python strategieën (MACrossover, RSI, etc.) naar JavaScript classes.

## 4. Frontend & Templating

- [ ] Maak een `views` map.
- [ ] Converteer de HTML-templates naar `.ejs` (of de gekozen templating engine).
    - `start.ejs`: Formulier om de simulatie te starten.
    - `dashboard.ejs`: Dashboard met de prestaties van de bots en de grafiek.
- [ ] Configureer Express om de templating engine te gebruiken.

## 5. API Endpoints (Routes)

- [ ] Maak een `routes` map.
- [ ] Definieer de volgende routes in Express:
    - `GET /`: Toont de startpagina (`start.ejs`).
    - `POST /`: Ontvangt de configuratie van het formulier, start de simulatie en redirect naar `/dashboard`.
    - `GET /dashboard`: Toont het dashboard met live data.

## 6. Grafieken

- [ ] Gebruik de `plotly` library aan de server-side om de grafiek te genereren (vergelijkbaar met de Python-versie).
- [ ] Geef de gegenereerde grafiek (als HTML-div) door aan de `dashboard.ejs` template.

## 7. Applicatie Starten

- [ ] Voeg een `start` script toe aan `package.json`: `"start": "node server.js"`
- [ ] Start de applicatie met `npm start`.
