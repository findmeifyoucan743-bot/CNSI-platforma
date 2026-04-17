# Configurare Email Automat — EmailJS

Urmați pașii de mai jos pentru a activa email-ul automat la înregistrare.

---

## Pasul 1 — Creare cont EmailJS

1. Mergeți la [https://www.emailjs.com](https://www.emailjs.com) și creați un cont gratuit
2. Planul gratuit permite **200 emailuri/lună** — suficient pentru uz intern

---

## Pasul 2 — Adăugare serviciu email

1. În dashboard EmailJS → **Email Services** → **Add New Service**
2. Alegeți **Gmail** (sau Outlook, etc.)
3. Conectați-vă contul Gmail când vi se solicită
4. Notați **Service ID** (ex: `service_abc123`)

---

## Pasul 3 — Creare template email

1. EmailJS Dashboard → **Email Templates** → **Create New Template**
2. Configurați template-ul exact așa:

### Subject (Subiect):
```
Bun venit în CNSI — Contul tău a fost creat
```

### Body (Corp email) — HTML:
```html
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  
  <div style="background: #071322; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
    <h1 style="color: #FFE066; font-size: 28px; letter-spacing: 4px; margin: 0;">CNSI</h1>
    <p style="color: rgba(255,255,255,0.6); font-size: 11px; letter-spacing: 2px; margin: 5px 0 0 0; text-transform: uppercase;">
      Centrul Național pentru Securitate și Informații
    </p>
  </div>

  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
    
    <p style="font-size: 16px; color: #071322; margin-bottom: 20px;">
      Stimate/Stimată <strong>{{to_name}}</strong>,
    </p>

    <p style="color: #2E4268; line-height: 1.7;">
      Contul dumneavoastră pe platforma CNSI a fost creat cu succes. 
      Mai jos găsiți datele de identificare:
    </p>

    <div style="background: #F5F8FD; border: 1px solid #CBD8EE; border-radius: 8px; padding: 20px; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #6B80A0; padding: 6px 0;">Nume Complet</td>
          <td style="font-size: 14px; font-weight: 600; color: #071322; padding: 6px 0; text-align: right;">{{to_name}}</td>
        </tr>
        <tr style="border-top: 1px solid #CBD8EE;">
          <td style="font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #6B80A0; padding: 6px 0;">Badge Number</td>
          <td style="font-size: 18px; font-weight: 800; color: #1E4DB7; padding: 6px 0; text-align: right; letter-spacing: 3px; font-family: monospace;">{{badge_number}}</td>
        </tr>
        <tr style="border-top: 1px solid #CBD8EE;">
          <td style="font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #6B80A0; padding: 6px 0;">Email</td>
          <td style="font-size: 13px; color: #2D6BE4; padding: 6px 0; text-align: right;">{{to_email}}</td>
        </tr>
        <tr style="border-top: 1px solid #CBD8EE;">
          <td style="font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #6B80A0; padding: 6px 0;">Rang Inițial</td>
          <td style="font-size: 13px; font-weight: 600; color: #071322; padding: 6px 0; text-align: right;">Agent Sub Acoperire</td>
        </tr>
      </table>
    </div>

    <div style="background: #DBEAFE; border-left: 3px solid #1E4DB7; padding: 12px 16px; border-radius: 0 6px 6px 0; margin-bottom: 20px;">
      <p style="margin: 0; font-size: 12px; color: #1E3A8A; line-height: 1.6;">
        <strong>Important:</strong> Badge Number-ul este identificatorul dumneavoastră unic în sistem. 
        Păstrați-l în siguranță și nu îl divulgați persoanelor neautorizate.
      </p>
    </div>

    <p style="color: #2E4268; line-height: 1.7;">
      {{message}}
    </p>

    <p style="color: #2E4268; line-height: 1.7; margin-top: 20px;">
      Cu stimă,<br>
      <strong>Departamentul IT — CNSI</strong>
    </p>

  </div>

  <div style="text-align: center; padding: 15px; color: #94A3B8; font-size: 10px; letter-spacing: 1px; text-transform: uppercase;">
    CNSI — Document confidențial. Acces restricționat.
  </div>

</div>
```

3. În secțiunea **To Email**: `{{to_email}}`
4. În secțiunea **From Name**: `CNSI — Sistem Automat`
5. Salvați template-ul și notați **Template ID** (ex: `template_xyz789`)

---

## Pasul 4 — Obțineți Public Key

1. EmailJS Dashboard → **Account** → **API Keys**
2. Copiați **Public Key** (ex: `user_AbCdEfGhIjKlMnOp`)

---

## Pasul 5 — Configurați în platformă

Deschideți `js/config.js` și completați:

```javascript
const EMAILJS_CONFIG = {
  publicKey:  'user_AbCdEfGhIjKlMnOp',   // ← Public Key de la Pasul 4
  serviceId:  'service_abc123',            // ← Service ID de la Pasul 2
  templateId: 'template_xyz789'            // ← Template ID de la Pasul 3
};
```

---

## Pasul 6 — Adăugați script-ul EmailJS în index.html

Deschideți `index.html` și adăugați **înainte** de `</head>`:

```html
<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
```

---

## Variabile disponibile în template

| Variabilă | Conținut |
|-----------|----------|
| `{{to_name}}` | Numele complet al agentului |
| `{{to_email}}` | Adresa de email a agentului |
| `{{badge_number}}` | Badge Number-ul unic generat |
| `{{message}}` | Mesaj suplimentar (ex: "Bun venit în CNSI!") |

---

## Test

După configurare, creați un cont de test pe platformă. 
Dacă emailul nu sosește, verificați:
1. Consola browser (F12) pentru erori
2. Folderul **Spam** al destinatarului
3. Că ați salvat corect template-ul în EmailJS
4. Că Public Key, Service ID și Template ID sunt corecte în `config.js`
