# iOS Store
Каталог iOS-приложений в стиле Liquid Glass. HTML/CSS/vanilla JS, без зависимостей и сборки; все пути относительные, работает на GitHub Pages в `/ios-store/`.

**Публикация:** загрузите файлы в репозиторий `ios-store` → Settings → Pages → `main` / root.
**Приложения:** редактируйте `apps.js` (шаблон в комментарии). Иконки — `assets/icons/`, скриншоты — `assets/screenshots/`.
**Установка:** кнопка активна только при `authorized: true` и `installUrl` с `itms-services://` или `https://`. Сайт ничего не подписывает и не обходит защиту iOS; нужны подписанный IPA и `manifest.plist` по HTTPS.
