/* Каталог приложений. Добавляйте объекты в массив APPS (пока он пуст).
   Шаблон записи:
   {
     id: "my-app",                  // уникальный, латиницей, без пробелов
     name: "Название",
     description: "Краткое описание",
     fullDescription: "Полное описание",
     version: "1.0.0",
     ios: "15.0+",
     size: "50 MB",
     category: "Productivity",
     developer: "Имя разработчика",  // необязательно
     details: "Дополнительная информация", // необязательно
     icon: "assets/icons/my-app.png",
     screenshots: ["assets/screenshots/my-app-1.png"],
     installUrl: "itms-services://?action=download-manifest&url=https://.../manifest.plist",
     authorized: true,              // true только если есть право распространять приложение
     popularity: 0,
     added: "2026-01-31",           // YYYY-MM-DD
     featured: false
   }
*/
window.APPS = [];
