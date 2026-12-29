<div dir="rtl">

# Music in Style על שרת של Google

האתר ומנוע ההפרדה יושבים באותה כתובת. בוחרים שיר באתר, והשרת מפריד אותו לשישה כלים ומחזיר אותם לבד. אין הורדה ואין העלאה חוזרת.

## הקמה (פעם אחת)
1. ב-console.cloud.google.com פותחים פרויקט ומפעילים בו חיוב. מומלץ להגדיר גם התראת תקציב.
2. נכנסים ל-shell.cloud.google.com ומדביקים:

</div>

```bash
git clone --depth 1 -b claude/practical-pascal-vi8del https://github.com/ori100alvay-sketch/music-in-style
bash music-in-style/cloud/deploy.sh PROJECT_ID
```

<div dir="rtl">

3. בוחרים קוד כניסה ומחכים. בסוף מופיעה כתובת האתר.

כדי להסיר: `gcloud run services delete music-in-style --region europe-west4`.

## מה חשוב לדעת
- השרת נכבה כשלא משתמשים בו. השיר הראשון אחרי הפסקה מחכה שהוא יתעורר.
- רק מי שיש לו את הקוד נכנס. השירים נמחקים מהשרת אחרי שעה.
- השרת לא מוריד שירים מיוטיוב או מספוטיפיי, רק מפריד קבצים שהמשתמש בוחר.
- `site/` הוא העתק של האתר שב-Claude. אחרי שינוי שם צריך להעתיק לכאן ולהריץ שוב את `deploy.sh`.

</div>
