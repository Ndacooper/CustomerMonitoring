# Customer Monitoring

Multi-Channel Support Dashboard für E-Mail, WhatsApp, SMS, Instagram und Facebook. Dieses Projekt enthält ein vollständiges Demo-Backend mit JWT-Login, REST-APIs und WebSocket-Updates sowie eine mehrseitige UI.

## Features
- KPI-Dashboard mit Live-Updates (WebSocket)
- Login per JWT (Demo-User)
- Ticket-Management inkl. Erstellung
- Kanal-Management mit Aktivierung/Deaktivierung
- Team-Performance-Ansicht
- Settings-Checkliste + Health-Check

## Quickstart
```bash
npm install
npm start
```

Anschließend öffne `http://localhost:3000`.

### Demo Login
- E-Mail: `admin@support.local`
- Passwort: `admin123`

## Environment
- `PORT` (optional, Standard: 3000)
- `JWT_SECRET` (unbedingt für Produktion setzen)

## Hinweise für Produktion
- HTTPS (Nginx + Let's Encrypt)
- Sichere Passwörter und Secrets
- Datenbank statt In-Memory Speicher
- Rate Limiting + Logging
