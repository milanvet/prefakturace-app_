# 🚀 Nasazení na Vercel - NÁVOD

## ✅ **CO POTŘEBUJETE:**

1. **GitHub účet** (zdarma) - na uložení kódu
2. **Vercel účet** (zdarma) - na hosting
3. **10 minut času**

---

## 📝 **KROK ZA KROKEM:**

### **KROK 1: Vytvořte GitHub účet (pokud nemáte)**

1. Jděte na: https://github.com
2. Klikněte "Sign up"
3. Vyplňte email, heslo
4. Ověřte email
5. ✅ Hotovo

### **KROK 2: Nahrajte kód na GitHub**

#### **Možnost A: Přes webové rozhraní (JEDNODUŠŠÍ)**

1. Přihlaste se na https://github.com
2. Klikněte **"New repository"** (zelené tlačítko vpravo nahoře)
3. Název: **`prefakturace-app`**
4. Public ✅
5. Klikněte **"Create repository"**
6. Na nové stránce klikněte **"uploading an existing file"**
7. Přetáhněte všechny soubory z této složky:
   - `index.html`
   - `app.js`
   - `vercel.json`
8. Klikněte **"Commit changes"**
9. ✅ Kód je na GitHubu!

#### **Možnost B: Přes Git (pokud umíte)**

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/vase-jmeno/prefakturace-app.git
git push -u origin main
```

### **KROK 3: Vytvořte Vercel účet**

1. Jděte na: https://vercel.com
2. Klikněte **"Sign Up"**
3. Vyberte **"Continue with GitHub"**
4. Autorizujte Vercel
5. ✅ Účet vytvořen!

### **KROK 4: Nasaďte aplikaci**

1. Na Vercel dashboard klikněte **"Add New"** → **"Project"**
2. Najděte repository **`prefakturace-app`**
3. Klikněte **"Import"**
4. Framework Preset: **"Other"**
5. Klikněte **"Deploy"**
6. **Počkejte 1-2 minuty...**
7. ✅ **HOTOVO!**

### **KROK 5: Získejte URL**

Po dokončení uvidíte:
```
🎉 Your project has been deployed!

prefakturace-app.vercel.app
```

**To je vaše URL!** Otevřete ji v prohlížeči.

---

## 🎯 **JAK TO POUŽÍVAT:**

1. **Otevřete:** `https://prefakturace-app.vercel.app` (nebo vaše URL)
2. **První návštěva:**
   - Získejte API klíč na console.anthropic.com
   - Vložte ho do aplikace
   - Klikněte "Uložit"
3. **Pak už jen:**
   - Nahrajete PDF
   - Čekáte ~10 sekund
   - Stáhnete fakturu

---

## 💰 **KOLIK TO STOJÍ:**

### **Vercel hosting:**
- ✅ **ZDARMA** až do:
  - 100 GB přenosů/měsíc
  - 100 GB hodiny buildů/měsíc
  - Neomezené deployments

**Pro vaše použití:** ZDARMA! (tisíce faktur měsíčně)

### **Anthropic API:**
- 🎁 **$5 kredit zdarma**
- 💵 **~0,30 Kč/faktura**
- 📊 **$5 = ~250-500 faktur**

---

## 🔧 **AKTUALIZACE APLIKACE:**

Pokud chci udělat vylepšení:

1. Pošlu vám nové soubory
2. Nahrajete je na GitHub (přes webové rozhraní)
3. Vercel **automaticky** nasadí novou verzi
4. **Hotovo!** (trvá ~1 minutu)

---

## 🌐 **VLASTNÍ DOMÉNA (volitelné):**

Pokud chcete např. `fakturace.vase-firma.cz`:

1. Ve Vercel projektu → Settings → Domains
2. Přidejte doménu
3. Nastavte DNS záznamy (Vercel vám řekne jak)
4. ✅ Hotovo

---

## 🔒 **BEZPEČNOST:**

- ✅ HTTPS automaticky
- ✅ API klíč v localStorage (jen ve vašem prohlížeči)
- ✅ Žádná databáze - nic se neukládá na serveru
- ✅ PDF jde přímo do Anthropic API

---

## 📞 **POTŘEBUJETE POMOC?**

Pokud něco nefunguje:
1. Zkontrolujte, že jste uploadli všechny 3 soubory
2. Zkuste "Redeploy" ve Vercel dashboardu
3. Podívejte se do Build Logs na chybovou hlášku

---

## 🎉 **HOTOVO!**

Teď máte:
- ✅ Aplikaci v cloudu
- ✅ Přístup odkudkoliv
- ✅ Automatické HTTPS
- ✅ Hosting ZDARMA
- ✅ Sdílitelnou URL

**Užijte si cloudovou verzi!** 🚀

---

**Kontakt:** Pokud potřebujete pomoct s nasazením, řekněte mi!
