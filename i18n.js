const localeOptions = ["tr", "en", "ru", "az"];
const localeNames = { tr: "Türkçe", en: "English", ru: "Русский", az: "Azərbaycan" };
const messages = {
  "Keşfet": ["Keşfet", "Discover", "Обзор", "Kəşf et"],
  "Mağaza": ["Mağaza", "Store", "Магазин", "Mağaza"],
  "Haberler": ["Haberler", "News", "Новости", "Xəbərlər"],
  "Koleksiyonlar": ["Koleksiyonlar", "Collections", "Подборки", "Kolleksiyalar"],
  "Hakkımızda": ["Hakkımızda", "About us", "О нас", "Haqqımızda"],
  "Gizlilik Politikası": ["Gizlilik Politikası", "Privacy Policy", "Политика конфиденциальности", "Məxfilik Siyasəti"],
  "Site links": ["Site bağlantıları", "Site links", "Ссылки сайта", "Sayt keçidləri"],
  "Manage ad privacy": ["Reklam məxfiliyini idarə et", "Manage ad privacy", "Настроить конфиденциальность рекламы", "Reklam məxfiliyini idarə et"],
  "Consent preferences are available through the configured CMP.": ["Gizlilik tercihleri yapılandırılmış CMP üzerinden yönetilebilir.", "Consent preferences are available through the configured CMP.", "Настройки согласия доступны через настроенную CMP.", "Razılıq seçimləri konfiqurasiya edilmiş CMP vasitəsilə idarə olunur."],
  "Yönetim": ["Yönetim", "Admin", "Администрирование", "İdarəetmə"],
  "Giriş yap": ["Giriş yap", "Sign in", "Войти", "Daxil ol"],
  "Profil": ["Profil", "Profile", "Профиль", "Profil"],
  "Arama": ["Arama", "Search", "Поиск", "Axtarış"],
  "Sepet": ["Sepet", "Cart", "Корзина", "Səbət"],
  "Menüyü aç": ["Menüyü aç", "Open menu", "Открыть меню", "Menyunu aç"],
  "Menüyü kapat": ["Menüyü kapat", "Close menu", "Закрыть меню", "Menyunu bağla"],
  "Ana navigasyon": ["Ana navigasyon", "Main navigation", "Основная навигация", "Əsas naviqasiya"],
  "Menü": ["Menü", "Menu", "Меню", "Menyu"],
  "Oyunda ara": ["Oyunda ara", "Search games", "Поиск игр", "Oyunda axtar"],
  "Oyunu, tür veya platform...": ["Oyun, tür veya platform...", "Game, genre or platform...", "Игра, жанр или платформа...", "Oyun, janr və ya platforma..."],
  "Oyun, tür veya platform...": ["Oyun, tür veya platform...", "Game, genre or platform...", "Игра, жанр или платформа...", "Oyun, janr və ya platforma..."],
  "Ara": ["Ara", "Search", "Найти", "Axtar"],
  "Aksiyon": ["Aksiyon", "Action", "Экшен", "Aksiyon"],
  "Kapat": ["Kapat", "Close", "Закрыть", "Bağla"],
  "OYUNCU PROFİLİ": ["OYUNCU PROFİLİ", "PLAYER PROFILE", "ПРОФИЛЬ ИГРОКА", "OYUNÇU PROFİLİ"],
  "Dünyanıza bağlanın.": ["Dünyanıza bağlanın.", "Connect to your world.", "Подключитесь к своему миру.", "Dünyanıza qoşulun."],
  "Hesabınızı oluşturun.": ["Hesabınızı oluşturun.", "Create your account.", "Создайте аккаунт.", "Hesabınızı yaradın."],
  "e-posta": ["e-posta", "Email", "Электронная почта", "e-poçt"],
  "şifre": ["şifre", "Password", "Пароль", "şifrə"],
  "Hesabınız yok mu? Üye olun": ["Hesabınız yok mu? Üye olun", "Don't have an account? Sign up", "Нет аккаунта? Зарегистрируйтесь", "Hesabınız yoxdur? Qeydiyyatdan keçin"],
  "Zaten hesabınız var mı? Giriş yapın": ["Zaten hesabınız var mı? Giriş yapın", "Already have an account? Sign in", "Уже есть аккаунт? Войти", "Artıq hesabınız var? Daxil olun"],
  "Oturumu kapat": ["Oturumu kapat", "Sign out", "Выйти", "Çıxış et"],
  "Yeni dünyalar": ["Yeni dünyalar", "New worlds", "Новые миры", "Yeni dünyalar"],
  "yakında.": ["yakında.", "coming soon.", "скоро.", "tezliklə."],
  "Henüz yayınlanmış oyun bulunmuyor.": ["Henüz yayınlanmış oyun bulunmuyor.", "No games have been published yet.", "Пока нет опубликованных игр.", "Hələ dərc olunmuş oyun yoxdur."],
  "Geçici olarak çevrimdışı.": ["Geçici olarak çevrimdışı.", "Temporarily offline.", "Временно недоступно.", "Müvəqqəti olaraq oflayndır."],
  "Temporarily offline.": ["Geçici olarak çevrimdışı.", "Temporarily offline.", "Временно недоступно.", "Müvəqqəti olaraq oflayndır."],
  "We will be back shortly.": ["Kısa süre içinde geri döneceğiz.", "We will be back shortly.", "Мы скоро вернёмся.", "Tezliklə geri dönəcəyik."],
  "Featured banner": ["Öne çıkan banner", "Featured banner", "Рекомендуемый баннер", "Seçilmiş banner"],
  "Featured game": ["Öne çıkan oyun", "Featured game", "Рекомендуемая игра", "Seçilmiş oyun"],
  "Explore now": ["Şimdi keşfet", "Explore now", "Исследовать", "İndi kəşf et"],
  "View game": ["Oyunu görüntüle", "View game", "Открыть игру", "Oyuna bax"],
  "Add to bag": ["Sepete ekle", "Add to cart", "В корзину", "Səbətə əlavə et"],
  "Add to cart": ["Sepete ekle", "Add to cart", "В корзину", "Səbətə əlavə et"],
  "View all": ["Tümünü gör", "View all", "Смотреть всё", "Hamısına bax"],
  "Featured Games": ["Öne Çıkan Oyunlar", "Featured Games", "Рекомендуемые игры", "Seçilmiş Oyunlar"],
  "Trending Games": ["Trend Oyunlar", "Trending Games", "Игры в тренде", "Trend Oyunlar"],
  "Popular Games": ["Popüler Oyunlar", "Popular Games", "Популярные игры", "Populyar Oyunlar"],
  "Latest Games": ["En Son Oyunlar", "Latest Games", "Новые игры", "Ən Son Oyunlar"],
  "Editor's Choice": ["Editörün Seçimi", "Editor's Choice", "Выбор редакции", "Redaktor Seçimi"],
  "Upcoming Games": ["Yakında Çıkacak Oyunlar", "Upcoming Games", "Скоро выйдут", "Tezliklə Çıxacaq Oyunlar"],
  "Free Games": ["Ücretsiz Oyunlar", "Free Games", "Бесплатные игры", "Pulsuz Oyunlar"],
  "Most Downloaded": ["En Çok İndirilenler", "Most Downloaded", "Самые скачиваемые", "Ən Çox Yüklənənlər"],
  "Recently Viewed": ["Son Görüntülenenler", "Recently Viewed", "Недавно просмотренные", "Son Baxılanlar"],
  "Most downloaded": ["En çok indirilen", "Most downloaded", "Самые скачиваемые", "Ən çox yüklənən"],
  "Game rating": ["Oyun puanı", "Game rating", "Рейтинг игры", "Oyun reytinqi"],
  "Game features": ["Oyun özellikleri", "Game features", "Особенности игры", "Oyun xüsusiyyətləri"],
  "Share": ["Paylaş", "Share", "Поделиться", "Paylaş"],
  "Game link copied.": ["Oyun bağlantısı kopyalandı.", "Game link copied.", "Ссылка на игру скопирована.", "Oyun linki kopyalandı."],
  "Unable to share this game.": ["Bu oyun paylaşılamadı.", "Unable to share this game.", "Не удалось поделиться игрой.", "Bu oyunu paylaşmaq mümkün olmadı."],
  "Switch to light theme": ["Açık temaya geç", "Switch to light theme", "Включить светлую тему", "İşıqlı temaya keç"],
  "Switch to dark theme": ["Koyu temaya geç", "Switch to dark theme", "Включить тёмную тему", "Qaranlıq temaya keç"],
  "Dark theme enabled.": ["Koyu tema etkin.", "Dark theme enabled.", "Тёмная тема включена.", "Qaranlıq tema aktivdir."],
  "Light theme enabled.": ["Açık tema etkin.", "Light theme enabled.", "Светлая тема включена.", "İşıqlı tema aktivdir."],
  "Coming soon": ["Yakında", "Coming soon", "Скоро", "Tezliklə"],
  "New game added": ["Yeni oyun eklendi", "New game added", "Добавлена новая игра", "Yeni oyun əlavə edildi"],
  "No notifications yet.": ["Henüz bildirim yok.", "No notifications yet.", "Пока нет уведомлений.", "Hələ bildiriş yoxdur."],
  "No recently viewed games yet.": ["Henüz görüntülenmiş oyun yok.", "No recently viewed games yet.", "Недавно просмотренных игр нет.", "Hələ baxılmış oyun yoxdur."],
  "Enter your email address first.": ["Önce e-posta adresinizi girin.", "Enter your email address first.", "Сначала введите адрес электронной почты.", "Əvvəlcə e-poçt ünvanınızı daxil edin."],
  "Password reset failed:": ["Şifre sıfırlama başarısız:", "Password reset failed:", "Не удалось сбросить пароль:", "Şifrə bərpası alınmadı:"],
  "Check your email for the password reset link.": ["Şifre sıfırlama bağlantısı için e-postanızı kontrol edin.", "Check your email for the password reset link.", "Проверьте почту для ссылки сброса пароля.", "Şifrə bərpa linki üçün e-poçtunuzu yoxlayın."],
  "Browse games": ["Oyunlara göz at", "Browse games", "Обзор игр", "Oyunlara bax"],
  "Browse by category": ["Kategoriye göre keşfet", "Browse by category", "По категориям", "Kateqoriyaya görə bax"],
  "Browse by platform": ["Platforma göre keşfet", "Browse by platform", "По платформам", "Platforma görə bax"],
  "Clear filters": ["Filtreleri temizle", "Clear filters", "Сбросить фильтры", "Filtrləri təmizlə"],
  "1 game found": ["1 oyun bulundu", "1 game found", "Найдена 1 игра", "1 oyun tapıldı"],
  "games found": ["{count} oyun bulundu", "{count} games found", "Найдено игр: {count}", "{count} oyun tapıldı"],
  "No games found": ["Oyun bulunamadı", "No games found", "Игры не найдены", "Oyun tapılmadı"],
  "Try changing or clearing your filters.": ["Filtreleri değiştirin veya temizleyin.", "Try changing or clearing your filters.", "Измените или сбросьте фильтры.", "Filtrləri dəyişin və ya təmizləyin."],
  "Page not found": ["Sayfa bulunamadı", "Page not found", "Страница не найдена", "Səhifə tapılmadı"],
  "The page you requested does not exist or has moved.": ["İstediğiniz sayfa mevcut değil veya taşınmış olabilir.", "The page you requested does not exist or has moved.", "Запрошенная страница не существует или была перемещена.", "İstədiyiniz səhifə mövcud deyil və ya ünvanı dəyişib."],
  "Back to homepage": ["Ana sayfaya dön", "Back to homepage", "На главную", "Ana səhifəyə qayıt"],
  "Play video": ["Videoyu oynat", "Play video", "Воспроизвести видео", "Videonu oynat"],
  "The embedded player is unavailable in this browser.": ["Yerleşik oynatıcı bu tarayıcıda kullanılamıyor.", "The embedded player is unavailable in this browser.", "Встроенный плеер недоступен в этом браузере.", "Daxil edilmiş oynadıcı bu brauzerdə əlçatan deyil."],
  "Selected by GAMEEXORA": ["GAMEEXORA tarafından seçildi", "Selected by GAMEEXORA", "Выбор GAMEEXORA", "GAMEEXORA seçimi"],
  "Explore game": ["Oyunu keşfet", "Explore game", "Подробнее об игре", "Oyunu kəşf et"],
  "All games": ["Tüm oyunlar", "All games", "Все игры", "Bütün oyunlar"],
  "All categories": ["Tüm kategoriler", "All categories", "Все категории", "Bütün kateqoriyalar"],
  "All platforms": ["Tüm platformlar", "All platforms", "Все платформы", "Bütün platformalar"],
  "Axtarışa uyğun oyun tapılmadı.": ["Aramanızla eşleşen oyun bulunamadı.", "No games match your search.", "По вашему запросу игр не найдено.", "Axtarışa uyğun oyun tapılmadı."],
  "Öne çıkanlar": ["Öne çıkanlar", "Featured", "Рекомендуемые", "Seçilənlər"],
  "Düşük fiyat": ["Düşük fiyat", "Price: low to high", "Сначала дешевле", "Əvvəlcə ucuz"],
  "Yüksek fiyat": ["Yüksek fiyat", "Price: high to low", "Сначала дороже", "Əvvəlcə baha"],
  "Bu ölçütlerde oyun bulunamadı.": ["Bu ölçütlerde oyun bulunamadı.", "No games match these filters.", "По заданным фильтрам игр не найдено.", "Bu meyarlara uyğun oyun tapılmadı."],
  "Gaming news": ["Oyun haberleri", "Gaming news", "Новости игр", "Oyun xəbərləri"],
  "Article not found.": ["Haber bulunamadı.", "Article not found.", "Статья не найдена.", "Xəbər tapılmadı."],
  "Back to news": ["Haberlere dön", "Back to news", "Назад к новостям", "Xəbərlərə qayıt"],
  "← All news": ["← Tüm haberler", "← All news", "← Все новости", "← Bütün xəbərlər"],
  "FEATURED": ["ÖNE ÇIKAN", "FEATURED", "РЕКОМЕНДУЕМОЕ", "SEÇİLMİŞ"],
  "No published articles yet.": ["Henüz yayımlanmış haber yok.", "No published articles yet.", "Пока нет опубликованных статей.", "Hələ dərc olunmuş xəbər yoxdur."],
  "Game not found.": ["Oyun bulunamadı.", "Game not found.", "Игра не найдена.", "Oyun tapılmadı."],
  "Back to games": ["Oyunlara dön", "Back to games", "Назад к играм", "Oyunlara qayıt"],
  "Gallery": ["Galeri", "Gallery", "Галерея", "Qalereya"],
  "Gameplay": ["Oynanış", "Gameplay", "Игровой процесс", "Oyun prosesi"],
  "Download": ["İndir", "Download", "Скачать", "Yüklə"],
  "Gallery image": ["Galeri görseli", "Gallery image", "Изображение галереи", "Qalereya şəkli"],
  "View image": ["Görseli görüntüle", "View image", "Открыть изображение", "Şəkilə bax"],
  "Close image": ["Görseli kapat", "Close image", "Закрыть изображение", "Şəkili bağla"],
  "Watch on YouTube": ["YouTube'da izle", "Watch on YouTube", "Смотреть на YouTube", "YouTube-da izlə"],
  "Official & authorized sources": ["Resmî ve izinli kaynaklar", "Official & authorized sources", "Официальные и разрешённые источники", "Rəsmi və icazəli mənbələr"],
  " · External destination": [" · Harici bağlantı", " · External destination", " · Внешняя ссылка", " · Xarici keçid"],
  "Player reviews": ["Oyuncu incelemeleri", "Player reviews", "Отзывы игроков", "Oyunçu rəyləri"],
  "Write a review": ["İnceleme yaz", "Write a review", "Написать отзыв", "Rəy yaz"],
  "Your review is posted after moderator approval.": ["İncelemeniz moderatör onayından sonra yayımlanır.", "Your review is posted after moderator approval.", "Ваш отзыв будет опубликован после проверки модератором.", "Rəyiniz moderator təsdiqindən sonra dərc olunacaq."],
  "Rating": ["Puan", "Rating", "Оценка", "Reytinq"],
  "Review text": ["İnceleme metni", "Review text", "Текст отзыва", "Rəy mətni"],
  "Send review": ["İncelemeyi gönder", "Submit review", "Отправить отзыв", "Rəyi göndər"],
  "Sign in before reviewing": ["İnceleme yazmak için giriş yapın", "Sign in to write a review", "Войдите, чтобы написать отзыв", "Rəy yazmaq üçün daxil olun"],
  "Sign in before writing a review.": ["İnceleme yazmadan önce giriş yapın.", "Sign in before writing a review.", "Войдите, прежде чем писать отзыв.", "Rəy yazmazdan əvvəl daxil olun."],
  "Review sent for moderation.": ["İnceleme moderasyona gönderildi.", "Review sent for moderation.", "Отзыв отправлен на модерацию.", "Rəy moderasiyaya göndərildi."],
  "Review submission failed:": ["İnceleme gönderilemedi:", "Review submission failed:", "Не удалось отправить отзыв:", "Rəy göndərilmədi:"],
  "Review must be between 3 and 2000 characters.": ["İnceleme 3 ile 2000 karakter arasında olmalıdır.", "Review must be between 3 and 2000 characters.", "Отзыв должен содержать от 3 до 2000 символов.", "Rəy 3–2000 simvol arasında olmalıdır."],
  "Unable to check your account:": ["Hesabınız kontrol edilemedi:", "Unable to check your account:", "Не удалось проверить аккаунт:", "Hesabı yoxlamaq mümkün olmadı:"],
  "Player": ["Oyuncu", "Player", "Игрок", "Oyunçu"],
  "Report review": ["İncelemeyi bildir", "Report review", "Пожаловаться на отзыв", "Rəyi şikayət et"],
  "No published reviews yet.": ["Henüz yayımlanmış inceleme yok.", "No published reviews yet.", "Пока нет опубликованных отзывов.", "Hələ dərc olunmuş rəy yoxdur."],
  "GAMEEXORA reply": ["GAMEEXORA yanıtı", "GAMEEXORA reply", "Ответ GAMEEXORA", "GAMEEXORA cavabı"],
  "Loading GAMEEXORA…": ["GAMEEXORA yükleniyor…", "Loading GAMEEXORA…", "Загрузка GAMEEXORA…", "GAMEEXORA yüklənir…"],
  "Yönetim paneli yükleniyor...": ["Yönetim paneli yükleniyor...", "Loading admin panel...", "Загрузка панели управления...", "İdarəetmə paneli yüklənir..."],
  "Loading…": ["Yükleniyor…", "Loading…", "Загрузка…", "Yüklənir…"],
  "CONNECTION ISSUE": ["BAĞLANTI SORUNU", "CONNECTION ISSUE", "ПРОБЛЕМА СОЕДИНЕНИЯ", "BAĞLANTI PROBLEMİ"],
  "We could not load the store.": ["Mağaza yüklenemedi.", "We could not load the store.", "Не удалось загрузить магазин.", "Mağazanı yükləmək mümkün olmadı."],
  "Try again": ["Tekrar dene", "Try again", "Повторить", "Yenidən cəhd et"],
  "GAMEEXORA / SETUP REQUIRED": ["GAMEEXORA / KURULUM GEREKLİ", "GAMEEXORA / SETUP REQUIRED", "GAMEEXORA / ТРЕБУЕТСЯ НАСТРОЙКА", "GAMEEXORA / QURAŞDIRMA TƏLƏB OLUNUR"],
  "Connect the live catalogue.": ["Canlı kataloğu bağlayın.", "Connect the live catalogue.", "Подключите каталог.", "Canlı kataloqu qoşun."],
  "The public store is disabled until Supabase is configured. Add the project URL and public anon key to": ["Supabase yapılandırılana kadar mağaza kapalıdır. Proje URL'sini ve herkese açık anon anahtarını şuraya ekleyin:", "The public store is disabled until Supabase is configured. Add the project URL and public anon key to", "Магазин отключён, пока не настроен Supabase. Добавьте URL проекта и публичный anon-ключ в", "Supabase qurulana qədər mağaza bağlıdır. Layihə URL-sini və açıq anon açarını buraya əlavə edin:"],
  "GAMEEXORA STORE": ["GAMEEXORA MAĞAZA", "GAMEEXORA STORE", "МАГАЗИН GAMEEXORA", "GAMEEXORA MAĞAZA"],
  "GAMEEXORA JOURNAL": ["GAMEEXORA DERGİSİ", "GAMEEXORA JOURNAL", "ЖУРНАЛ GAMEEXORA", "GAMEEXORA JURNALI"],
  "Trending now": ["Şimdi trend", "Trending now", "Сейчас в тренде", "İndi trenddə"],
  "Popular games": ["Popüler oyunlar", "Popular games", "Популярные игры", "Populyar oyunlar"],
  "Recently added": ["Son eklenenler", "Recently added", "Недавно добавленные", "Yeni əlavə olunanlar"],
  "Search games": ["Oyun ara", "Search games", "Поиск игр", "Oyun axtar"],
  "Why are you reporting this review?": ["Bu incelemeyi neden bildiriyorsunuz?", "Why are you reporting this review?", "Почему вы жалуетесь на этот отзыв?", "Bu rəyi niyə şikayət edirsiniz?"],
  "Review reports require a connected account.": ["İnceleme bildirimi için hesabınıza giriş yapmalısınız.", "Review reports require a connected account.", "Чтобы пожаловаться на отзыв, войдите в аккаунт.", "Rəyi şikayət etmək üçün hesaba daxil olun."],
  "Report was not submitted:": ["Bildirim gönderilemedi:", "Report was not submitted:", "Жалоба не отправлена:", "Şikayət göndərilmədi:"],
  "Thank you. The review was sent to moderation.": ["Teşekkürler. İnceleme moderasyona gönderildi.", "Thank you. The review was sent to moderation.", "Спасибо. Отзыв отправлен на модерацию.", "Təşəkkürlər. Rəy moderasiyaya göndərildi."],
  "Sign in before reporting a review.": ["İncelemeyi bildirmeden önce giriş yapın.", "Sign in before reporting a review.", "Войдите, прежде чем жаловаться на отзыв.", "Rəyi şikayət etməzdən əvvəl daxil olun."],
  "Game artwork unavailable": ["Oyun görseli kullanılamıyor", "Game artwork unavailable", "Изображение игры недоступно", "Oyun təsviri əlçatan deyil"],
  "Your cart is empty": ["Sepetiniz boş", "Your cart is empty", "Корзина пуста", "Səbətiniz boşdur"],
  "sepete eklendi": ["sepete eklendi", "added to cart", "добавлена в корзину", "səbətə əlavə edildi"],
  "Profile": ["Profil", "Profile", "Профиль", "Profil"],
  "Welcome back,": ["Tekrar hoş geldiniz,", "Welcome back,", "С возвращением,", "Yenidən xoş gəldiniz,"],
  "Sign in to view your profile.": ["Profilinizi görmek için giriş yapın.", "Sign in to view your profile.", "Войдите, чтобы открыть профиль.", "Profilə baxmaq üçün daxil olun."],
  "Sign in": ["Giriş yap", "Sign in", "Войти", "Daxil ol"],
  "Member since": ["Üyelik tarihi", "Member since", "Участник с", "Üzvlük tarixi"],
  "Edit profile": ["Profili düzenle", "Edit profile", "Редактировать профиль", "Profili redaktə et"],
  "Share profile": ["Profili paylaş", "Share profile", "Поделиться профилем", "Profili paylaş"],
  "About": ["Hakkında", "About", "О себе", "Haqqında"],
  "This player has not added a bio yet.": ["Bu oyuncu henüz hakkında bilgisi eklemedi.", "This player has not added a bio yet.", "Игрок ещё не добавил описание.", "Bu oyunçu hələ məlumat əlavə etməyib."],
  "Country": ["Ülke", "Country", "Страна", "Ölkə"],
  "Website": ["Web sitesi", "Website", "Сайт", "Veb-sayt"],
  "Favorite genres": ["Favori türler", "Favorite genres", "Любимые жанры", "Sevimli janrlar"],
  "Favorite platforms": ["Favori platformlar", "Favorite platforms", "Любимые платформы", "Sevimli platformlar"],
  "No preferences added.": ["Henüz tercih eklenmedi.", "No preferences added.", "Предпочтения не добавлены.", "Hələ seçim əlavə edilməyib."],
  "Favorites": ["Favoriler", "Favorites", "Избранное", "Sevimlilər"],
  "Recently viewed": ["Son görüntülenenler", "Recently viewed", "Недавно просмотренные", "Son baxılanlar"],
  "Reviews": ["İncelemeler", "Reviews", "Отзывы", "Rəylər"],
  "Average rating": ["Ortalama puan", "Average rating", "Средняя оценка", "Ortalama reytinq"],
  "Profile settings": ["Profil ayarları", "Profile settings", "Настройки профиля", "Profil ayarları"],
  "Display name": ["Görünen ad", "Display name", "Отображаемое имя", "Görünən ad"],
  "Avatar URL": ["Avatar URL'si", "Avatar URL", "URL аватара", "Avatar URL-i"],
  "Upload avatar": ["Avatar yükle", "Upload avatar", "Загрузить аватар", "Avatar yüklə"],
  "Banner URL": ["Banner URL'si", "Banner URL", "URL баннера", "Banner URL-i"],
  "Upload banner": ["Banner yükle", "Upload banner", "Загрузить баннер", "Banner yüklə"],
  "One item per line": ["Her satıra bir değer", "One item per line", "По одному значению на строку", "Hər sətirdə bir dəyər"],
  "Show this profile publicly": ["Bu profili herkese açık göster", "Show this profile publicly", "Показывать профиль публично", "Bu profili hamıya açıq göstər"],
  "Save profile": ["Profili kaydet", "Save profile", "Сохранить профиль", "Profili yadda saxla"],
  "Game collection": ["Oyun koleksiyonu", "Game collection", "Коллекция игр", "Oyun kolleksiyası"],
  "Activity": ["Etkinlik", "Activity", "Активность", "Fəaliyyət"],
  "Community": ["Topluluk", "Community", "Сообщество", "İcma"],
  "Player reviews": ["Oyuncu incelemeleri", "Player reviews", "Отзывы игрока", "Oyunçu rəyləri"],
  "Profile not found": ["Profil bulunamadı", "Profile not found", "Профиль не найден", "Profil tapılmadı"],
  "Profile link copied.": ["Profil bağlantısı kopyalandı.", "Profile link copied.", "Ссылка на профиль скопирована.", "Profil linki kopyalandı."],
  "Unable to copy profile link.": ["Profil bağlantısı kopyalanamadı.", "Unable to copy profile link.", "Не удалось скопировать ссылку.", "Profil linkini kopyalamaq mümkün olmadı."],
  "Use a valid HTTP or HTTPS URL.": ["Geçerli bir HTTP veya HTTPS URL'si kullanın.", "Use a valid HTTP or HTTPS URL.", "Используйте корректный HTTP/HTTPS URL.", "Etibarlı HTTP və ya HTTPS URL istifadə edin."],
  "Signed out.": ["Oturum kapatıldı.", "Signed out.", "Вы вышли из аккаунта.", "Hesabdan çıxış edildi."],
  "Unable to sign out:": ["Oturum kapatılamadı:", "Unable to sign out:", "Не удалось выйти:", "Çıxış etmək mümkün olmadı:"],
  "Account services are not configured yet.": ["Hesap hizmetleri henüz yapılandırılmadı.", "Account services are not configured yet.", "Службы аккаунта ещё не настроены.", "Hesab xidmətləri hələ qurulmayıb."],
  "Use a password with at least 8 characters.": ["En az 8 karakterli bir şifre kullanın.", "Use a password with at least 8 characters.", "Используйте пароль не короче 8 символов.", "Ən azı 8 simvollu parol istifadə edin."],
  "Check your email to confirm your new account.": ["Yeni hesabınızı doğrulamak için e-postanızı kontrol edin.", "Check your email to confirm your new account.", "Проверьте почту, чтобы подтвердить аккаунт.", "Yeni hesabı təsdiqləmək üçün e-poçtunuzu yoxlayın."],
  "Signed in successfully.": ["Başarıyla giriş yapıldı.", "Signed in successfully.", "Вход выполнен.", "Uğurla daxil oldunuz."],
  "Account created.": ["Hesap oluşturuldu.", "Account created.", "Аккаунт создан.", "Hesab yaradıldı."],
  "Account request failed.": ["Hesap isteği başarısız oldu.", "Account request failed.", "Не удалось выполнить запрос аккаунта.", "Hesab sorğusu uğursuz oldu."],
  "Sepetiniz boş": ["Sepetiniz boş", "Your cart is empty", "Корзина пуста", "Səbətiniz boşdur"],
  "OYUNLAR": ["OYUNLAR", "GAMES", "ИГРЫ", "OYUNLAR"],
  "Oyunlar": ["Oyunlar", "Games", "Игры", "Oyunlar"],
  "Oyun": ["Oyun", "Game", "Игра", "Oyun"],
  "Durum": ["Durum", "Status", "Статус", "Status"],
  "Geliştirici": ["Geliştirici", "Developer", "Разработчик", "Tərtibatçı"],
  "Görüntülenme": ["Görüntülenme", "Views", "Просмотры", "Baxış sayı"],
  "Kontrol paneli": ["Kontrol paneli", "Dashboard", "Панель управления", "İdarə paneli"],
  "Site ana sayfası": ["Site ana sayfası", "Public homepage", "Главная страница сайта", "Saytın ana səhifəsi"],
  "Profilim": ["Profilim", "My profile", "Мой профиль", "Profilim"],
  "Yönetici profilinizi ve profil fotoğrafınızı yönetin.": ["Yönetici profilinizi ve profil fotoğrafınızı yönetin.", "Manage your administrator profile and profile photo.", "Управляйте профилем администратора и фотографией.", "İdarəçi profilinizi və profil şəklinizi idarə edin."],
  "Profil yükleniyor…": ["Profil yükleniyor…", "Loading profile…", "Загрузка профиля…", "Profil yüklənir…"],
  "Profil fotoğrafı": ["Profil fotoğrafı", "Profile photo", "Фотография профиля", "Profil şəkli"],
  "JPEG, PNG, WebP veya AVIF · en fazla 10 MB": ["JPEG, PNG, WebP veya AVIF · en fazla 10 MB", "JPEG, PNG, WebP or AVIF · up to 10 MB", "JPEG, PNG, WebP или AVIF · до 10 МБ", "JPEG, PNG, WebP və ya AVIF · ən çox 10 MB"],
  "10 MB'dan küçük JPEG, PNG, WebP veya AVIF görsel seçin.": ["10 MB'dan küçük JPEG, PNG, WebP veya AVIF görsel seçin.", "Choose a JPEG, PNG, WebP or AVIF image under 10 MB.", "Выберите изображение JPEG, PNG, WebP или AVIF размером до 10 МБ.", "10 MB-dan kiçik JPEG, PNG, WebP və ya AVIF şəkli seçin."],
  "Fotoğraf önizlemesi açılamadı.": ["Fotoğraf önizlemesi açılamadı.", "Could not preview the photo.", "Не удалось просмотреть фотографию.", "Şəkilə önbaxış açıla bilmədi."],
  "Profil güncellendi.": ["Profil güncellendi.", "Profile updated.", "Профиль обновлён.", "Profil yeniləndi."],
  "Profil güncellenemedi:": ["Profil güncellenemedi:", "Could not update profile:", "Не удалось обновить профиль:", "Profili yeniləmək mümkün olmadı:"],
  "Yeni oyun ekle": ["Yeni oyun ekle", "Add new game", "Добавить игру", "Yeni oyun əlavə et"],
  "Platformlar": ["Platformlar", "Platforms", "Платформы", "Platformalar"],
  "Görseller ve videolar": ["Görseller ve videolar", "Images and videos", "Изображения и видео", "Şəkillər və videolar"],
  "İncelemeler ve yorumlar": ["İncelemeler ve yorumlar", "Reviews and comments", "Отзывы и комментарии", "Rəylər və şərhlər"],
  "Bannerlar": ["Bannerlar", "Banners", "Баннеры", "Bannerlər"],
  "Kullanıcılar": ["Kullanıcılar", "Users", "Пользователи", "İstifadəçilər"],
  "Oyun haberleri": ["Oyun haberleri", "Gaming news", "Новости игр", "Oyun xəbərləri"],
  "Ana sayfa içeriği": ["Ana sayfa içeriği", "Homepage content", "Содержимое главной страницы", "Ana səhifə məzmunu"],
  "Web sitesi ayarları": ["Web sitesi ayarları", "Website settings", "Настройки сайта", "Veb-sayt parametrləri"],
  "Yönetici rolleri": ["Yönetici rolleri", "Admin roles", "Роли администраторов", "İdarəçi rolları"],
  "Yönetici etkinlikleri": ["Yönetici etkinlikleri", "Admin activity", "Действия администраторов", "İdarəçi fəaliyyəti"],
  "ÇALIŞMA ALANI": ["ÇALIŞMA ALANI", "WORKSPACE", "РАБОЧАЯ ОБЛАСТЬ", "İŞ SAHƏSİ"],
  "Çıkış yap": ["Çıkış yap", "Sign out", "Выйти", "Çıxış et"],
  "Genel bakış yükleniyor…": ["Genel bakış yükleniyor…", "Loading overview…", "Загрузка обзора…", "Ümumi baxış yüklənir…"],
  "Oyun kataloğunuzu oluşturun, düzenleyin ve yayınlayın.": ["Oyun kataloğunuzu oluşturun, düzenleyin ve yayınlayın.", "Create, edit and publish your game catalogue.", "Создавайте, редактируйте и публикуйте каталог игр.", "Oyun kataloqu yaradın, redaktə edin və dərc edin."],
  "Oyunları etkin ve sıralanabilir kategorilerle düzenleyin.": ["Oyunları etkin ve sıralanabilir kategorilerle düzenleyin.", "Organize games with active, sortable categories.", "Организуйте игры с активными категориями и сортировкой.", "Oyunları aktiv və sıralana bilən kateqoriyalarla təşkil edin."],
  "Katalogda desteklenen platformları yönetin.": ["Katalogda desteklenen platformları yönetin.", "Manage platforms supported in the catalogue.", "Управляйте платформами каталога.", "Kataloqda dəstəklənən platformaları idarə edin."],
  "Bağlantı": ["Bağlantı", "Link", "Ссылка", "Keçid"],
  "Bağlantıyı kaldır": ["Bağlantıyı kaldır", "Remove link", "Удалить ссылку", "Keçidi sil"],
  "İndirme bağlantıları": ["İndirme bağlantıları", "Download links", "Ссылки для загрузки", "Yükləmə keçidləri"],
  "İÇERİK": ["İÇERİK", "CONTENT", "СОДЕРЖАНИЕ", "MƏZMUN"],
  "Yeni kayıt": ["Yeni kayıt", "New record", "Новая запись", "Yeni qeyd"],
  "İptal": ["İptal", "Cancel", "Отмена", "Ləğv et"],
  "Değişiklikleri kaydet": ["Değişiklikleri kaydet", "Save changes", "Сохранить изменения", "Dəyişiklikləri saxla"],
  "Kaydet": ["Kaydet", "Save", "Сохранить", "Saxla"],
  "İsteğe bağlı": ["İsteğe bağlı", "Optional", "Необязательно", "İstəyə bağlı"],
  "Etkin": ["Etkin", "Active", "Активно", "Aktiv"],
  "Devre dışı": ["Devre dışı", "Inactive", "Неактивно", "Deaktiv"],
  "Taslak": ["Taslak", "Draft", "Черновик", "Qaralama"],
  "Yayında": ["Yayında", "Published", "Опубликовано", "Dərc olunub"],
  "Yayında değil": ["Yayında değil", "Unpublished", "Не опубликовано", "Dərc olunmayıb"],
  "Beklemede": ["Beklemede", "Pending", "Ожидает", "Gözləyir"],
  "Gizli": ["Gizli", "Hidden", "Скрыто", "Gizli"],
  "Çözüldü": ["Çözüldü", "Resolved", "Решено", "Həll edildi"],
  "Reddedildi": ["Reddedildi", "Dismissed", "Отклонено", "Rədd edildi"],
  "Kategori": ["Kategori", "Category", "Категория", "Kateqoriya"],
  "Platform": ["Platform", "Platform", "Платформа", "Platforma"],
  "İnceleme": ["İnceleme", "Review", "Отзыв", "Rəy"],
  "Kullanıcı": ["Kullanıcı", "User", "Пользователь", "İstifadəçi"],
  "Açıklama": ["Açıklama", "Description", "Описание", "Təsvir"],
  "Başlık": ["Başlık", "Title", "Заголовок", "Başlıq"],
  "İşlemler": ["İşlemler", "Actions", "Действия", "Əməliyyatlar"],
  "Düzenle": ["Düzenle", "Edit", "Изменить", "Redaktə et"],
  "Sil": ["Sil", "Delete", "Удалить", "Sil"],
  "Yayınla": ["Yayınla", "Publish", "Опубликовать", "Dərc et"],
  "Yayından kaldır": ["Yayından kaldır", "Unpublish", "Снять с публикации", "Dərcdən qaldır"],
  "Sayfa": ["Sayfa", "Page", "Страница", "Səhifə"],
  "Önceki": ["Önceki", "Previous", "Предыдущая", "Əvvəlki"],
  "Sonraki": ["Sonraki", "Next", "Следующая", "Növbəti"],
  "Kayıt": ["Kayıt", "Record", "Запись", "Qeyd"],
  "Düzenlemeler ve incelemeler": ["Düzenlemeler ve incelemeler", "Edits and reviews", "Изменения и отзывы", "Redaktələr və rəylər"],
  "Görsel URL'si": ["Görsel URL'si", "Image URL", "URL изображения", "Şəkil URL-i"],
  "Video başlığı": ["Video başlığı", "Video title", "Название видео", "Video başlığı"],
  "Bağlantı başlığı": ["Bağlantı başlığı", "Link title", "Название ссылки", "Keçid başlığı"],
  "İndirme URL'si": ["İndirme URL'si", "Download URL", "URL загрузки", "Yükləmə URL-i"],
  "Çeviriler": ["Çeviriler", "Translations", "Переводы", "Tərcümələr"],
  "Çeviri yoksa Türkçe içerik gösterilir.": ["Çeviri yoksa Türkçe içerik gösterilir.", "Turkish text is shown when a translation is missing.", "Если перевод отсутствует, показывается турецкий текст.", "Tərcümə olmadıqda türk dilində mətn göstərilir."],
  "Henüz indirme bağlantısı eklenmedi.": ["Henüz indirme bağlantısı eklenmedi.", "No download links added yet.", "Ссылки для загрузки ещё не добавлены.", "Hələ yükləmə keçidi əlavə edilməyib."],
  "Dosya yükle": ["Dosya yükle", "Upload file", "Загрузить файл", "Fayl yüklə"],
  "Birden fazla seçim için Ctrl veya ⌘ tuşunu basılı tutun.": ["Birden fazla seçim için Ctrl veya ⌘ tuşunu basılı tutun.", "Hold Ctrl or ⌘ to select multiple items.", "Удерживайте Ctrl или ⌘ для выбора нескольких пунктов.", "Birdən çox seçim üçün Ctrl və ya ⌘ düyməsini basılı saxlayın."],
  "Yönetici paneli": ["Yönetici paneli", "Admin panel", "Панель администратора", "İdarəçi paneli"],
  "Görseller ve ekran görüntüleri": ["Görseller ve ekran görüntüleri", "Images and screenshots", "Изображения и скриншоты", "Şəkillər və ekran görüntüləri"],
  "YouTube videoları": ["YouTube videoları", "YouTube videos", "Видео YouTube", "YouTube videoları"],
  "Dil": ["Dil", "Language", "Язык", "Dil"],
  "Diller": ["Diller", "Languages", "Языки", "Dillər"],
  "Türkçe": ["Türkçe", "Turkish", "Турецкий", "Türk dili"],
  "Oyun adı": ["Oyun adı", "Game title", "Название игры", "Oyunun adı"],
  "Kısa açıklama": ["Kısa açıklama", "Short description", "Краткое описание", "Qısa təsvir"],
  "Uzun açıklama": ["Uzun açıklama", "Full description", "Полное описание", "Tam təsvir"],
  "Kategori adı": ["Kategori adı", "Category name", "Название категории", "Kateqoriya adı"],
  "Platform adı": ["Platform adı", "Platform name", "Название платформы", "Platform adı"],
  "Alternatif metin": ["Alternatif metin", "Alt text", "Альтернативный текст", "Alternativ mətn"],
  "Bağlantı etiketi": ["Bağlantı etiketi", "Link label", "Название ссылки", "Keçid etiketi"],
  "Kaynak web sitesi": ["Kaynak web sitesi", "Source website", "Сайт-источник", "Mənbə veb-saytı"],
  "Yönetici yanıtı": ["Yönetici yanıtı", "Admin reply", "Ответ администратора", "İdarəçi cavabı"],
  "Haber içeriği": ["Haber içeriği", "Article content", "Содержание статьи", "Xəbər məzmunu"],
  "Bölüm başlığı": ["Bölüm başlığı", "Section title", "Название раздела", "Bölmə başlığı"],
  "Yayın durumu": ["Yayın durumu", "Publication status", "Статус публикации", "Dərc statusu"],
  "Yaş derecelendirmesi": ["Yaş derecelendirmesi", "Age rating", "Возрастной рейтинг", "Yaş reytinqi"],
  "Fiyat": ["Fiyat", "Price", "Цена", "Qiymət"],
  "Yayıncı": ["Yayıncı", "Publisher", "Издатель", "Nəşriyyatçı"],
  "Dosya boyutu": ["Dosya boyutu", "File size", "Размер файла", "Fayl ölçüsü"],
  "Diller (virgülle ayırın)": ["Diller (virgülle ayırın)", "Languages (comma-separated)", "Языки (через запятую)", "Dillər (vergüllə ayırın)"],
  "Sistem gereksinimleri (JSON)": ["Sistem gereksinimleri (JSON)", "System requirements (JSON)", "Системные требования (JSON)", "Sistem tələbləri (JSON)"],
  "Resmî web sitesi": ["Resmî web sitesi", "Official website", "Официальный сайт", "Rəsmi veb-sayt"],
  "Öne çıkan": ["Öne çıkan", "Featured", "Рекомендуемое", "Seçilmiş"],
  "Trend": ["Trend", "Trending", "В тренде", "Trend"],
  "Popüler": ["Popüler", "Popular", "Популярное", "Populyar"],
  "Yeni çıkan": ["Yeni çıkan", "New release", "Новинка", "Yeni çıxan"],
  "Tüm durumlar": ["Tüm durumlar", "All statuses", "Все статусы", "Bütün statuslar"],
  "Tüm kategoriler": ["Tüm kategoriler", "All categories", "Все категории", "Bütün kateqoriyalar"],
  "Tüm platformlar": ["Tüm platformlar", "All platforms", "Все платформы", "Bütün platformalar"],
  "Son eklenen": ["Son eklenen", "Recently added", "Недавно добавленные", "Yeni əlavə olunan"],
  "Başlık (A–Z)": ["Başlık (A–Z)", "Title (A–Z)", "Название (А–Я)", "Başlıq (A–Z)"],
  "Çıkış tarihi": ["Çıkış tarihi", "Release date", "Дата выхода", "Buraxılış tarixi"],
  "En çok görüntülenen": ["En çok görüntülenen", "Most viewed", "Самые просматриваемые", "Ən çox baxılan"],
  "Kategoriler": ["Kategoriler", "Categories", "Категории", "Kateqoriyalar"],
  "Web sitesi görüntülenmeleri": ["Web sitesi görüntülenmeleri", "Website views", "Просмотры сайта", "Veb-sayt baxışları"],
  "Kayıtlı kullanıcılar": ["Kayıtlı kullanıcılar", "Registered users", "Зарегистрированные пользователи", "Qeydiyyatdan keçmiş istifadəçilər"],
  "İncelemeler": ["İncelemeler", "Reviews", "Отзывы", "Rəylər"],
  "Bekleyen şikâyetler": ["Bekleyen şikâyetler", "Pending reports", "Жалобы на рассмотрении", "Gözləyən şikayətlər"],
  "Canlı veritabanı sayısı": ["Canlı veritabanı sayısı", "Live database count", "Количество в базе данных", "Canlı verilənlər bazasının sayı"],
  "Oyun platformunuzun anlık genel görünümü.": ["Oyun platformunuzun anlık genel görünümü.", "A live overview of your gaming platform.", "Обзор вашей игровой платформы в реальном времени.", "Oyun platformanızın canlı icmalı."],
  "Rolünüze göre yetkilendirilmiş çalışma alanı özeti.": ["Rolünüze göre yetkilendirilmiş çalışma alanı özeti.", "Workspace summary for your assigned role.", "Обзор рабочего пространства согласно вашей роли.", "Rolunuza uyğun iş sahəsinin xülasəsi."],
  "En çok görüntülenen oyunlar": ["En çok görüntülenen oyunlar", "Most viewed games", "Самые популярные игры", "Ən çox baxılan oyunlar"],
  "Oyun sayfası görüntülenme sayılarına göre": ["Oyun sayfası görüntülenme sayılarına göre", "By game page views", "По просмотрам страниц игр", "Oyun səhifəsinin baxış sayına görə"],
  "Oyunları görüntüle ↗": ["Oyunları görüntüle ↗", "View games ↗", "Смотреть игры ↗", "Oyunlara bax ↗"],
  "Henüz görüntülenen oyun yok.": ["Henüz görüntülenen oyun yok.", "No viewed games yet.", "Пока нет просмотров игр.", "Hələ baxılmış oyun yoxdur."],
  "Son eklenen oyunlar": ["Son eklenen oyunlar", "Recently added games", "Недавно добавленные игры", "Yeni əlavə olunan oyunlar"],
  "En yeni oyun kayıtları": ["En yeni oyun kayıtları", "Newest game records", "Последние записи игр", "Ən yeni oyun qeydləri"],
  "Tüm oyunlar ↗": ["Tüm oyunlar ↗", "All games ↗", "Все игры ↗", "Bütün oyunlar ↗"],
  "Veritabanında henüz oyun yok.": ["Veritabanında henüz oyun yok.", "There are no games in the database yet.", "В базе данных пока нет игр.", "Verilənlər bazasında hələ oyun yoxdur."],
  "Yeni kullanıcılar": ["Yeni kullanıcılar", "New users", "Новые пользователи", "Yeni istifadəçilər"],
  "Son kayıt olan kullanıcılar": ["Son kayıt olan kullanıcılar", "Latest registered users", "Последние зарегистрированные пользователи", "Son qeydiyyatdan keçən istifadəçilər"],
  "Kullanıcıları görüntüle ↗": ["Kullanıcıları görüntüle ↗", "View users ↗", "Смотреть пользователей ↗", "İstifadəçilərə bax ↗"],
  "Henüz kayıtlı kullanıcı yok.": ["Henüz kayıtlı kullanıcı yok.", "No registered users yet.", "Зарегистрированных пользователей пока нет.", "Hələ qeydiyyatdan keçmiş istifadəçi yoxdur."],
  "Etkinlik kaydı": ["Etkinlik kaydı", "Activity log", "Журнал действий", "Fəaliyyət jurnalı"],
  "Son yönetici işlemleri": ["Son yönetici işlemleri", "Recent admin actions", "Последние действия администратора", "Son idarəçi əməliyyatları"],
  "Tüm kayıtlar ↗": ["Tüm kayıtlar ↗", "View all records ↗", "Все записи ↗", "Bütün qeydlər ↗"],
  "Henüz etkinlik kaydı yok.": ["Henüz etkinlik kaydı yok.", "No activity recorded yet.", "Действий пока нет.", "Hələ fəaliyyət qeydi yoxdur."],
  "Kayıt bulunamadı. Başlamak için ilk kaydınızı oluşturun.": ["Kayıt bulunamadı. Başlamak için ilk kaydınızı oluşturun.", "No records found. Create your first record to get started.", "Записи не найдены. Создайте первую запись.", "Qeyd tapılmadı. Başlamaq üçün ilk qeydinizi yaradın."],
  "Çoğalt": ["Çoğalt", "Duplicate", "Дублировать", "Çoxalt"],
  "Yanıtla": ["Yanıtla", "Reply", "Ответить", "Cavab ver"],
  "Kullanıcı incelemelerini görüntüle": ["Kullanıcı incelemelerini görüntüle", "View user reviews", "Смотреть отзывы пользователя", "İstifadəçi rəylərinə bax"],
  "Yeniden etkinleştir": ["Yeniden etkinleştir", "Reactivate", "Активировать", "Yenidən aktivləşdir"],
  "Askıya al": ["Askıya al", "Suspend", "Приостановить", "Dayandır"],
  "Hesabı sil": ["Hesabı sil", "Delete account", "Удалить аккаунт", "Hesabı sil"],
  "Yönetici erişimi doğrulanamadı:": ["Yönetici erişimi doğrulanamadı:", "Could not verify admin access:", "Не удалось проверить доступ администратора:", "İdarəçi girişi təsdiqlənmədi:"],
  "Bu hesapta yönetici erişimi bulunmuyor.": ["Bu hesapta yönetici erişimi bulunmuyor.", "This account does not have admin access.", "У этой учётной записи нет доступа администратора.", "Bu hesabın idarəçi girişi yoxdur."],
  "Yönetici rolünüz bu bölümü yönetme iznine sahip değil.": ["Yönetici rolünüz bu bölümü yönetme iznine sahip değil.", "Your admin role is not permitted to manage this section.", "Ваша роль администратора не позволяет управлять этим разделом.", "İdarəçi rolunuz bu bölməni idarə etməyə icazə vermir."],
  "Kayıtlar yüklenemedi.": ["Kayıtlar yüklenemedi.", "Could not load records.", "Не удалось загрузить записи.", "Qeydləri yükləmək mümkün olmadı."],
  "Tekrar dene": ["Tekrar dene", "Try again", "Повторить", "Yenidən cəhd et"],
  "Şikâyetleri görüntüle ↗": ["Şikâyetleri görüntüle ↗", "View reports ↗", "Смотреть жалобы ↗", "Şikayətlərə bax ↗"],
  "Çıkış yılı": ["Çıkış yılı", "Release year", "Год выпуска", "Buraxılış ili"],
  "Sıralama": ["Sıralama", "Sort", "Сортировка", "Sıralama"],
  "Katalogda ara...": ["Katalogda ara...", "Search the catalogue...", "Поиск в каталоге...", "Kataloqda axtar..."],
  "kayıt": ["kayıt", "records", "записей", "qeyd"],
  "kayıt gösteriliyor": ["kayıt gösteriliyor", "records shown", "записей показано", "qeyd göstərilir"],
  "Sayfa ": ["Sayfa ", "Page ", "Страница ", "Səhifə "],
  "Yeni oyun": ["Yeni oyun", "New game", "Новая игра", "Yeni oyun"],
  "Oyun ekle": ["Oyun ekle", "Add game", "Добавить игру", "Oyun əlavə et"],
  "Kategori ekle": ["Kategori ekle", "Add category", "Добавить категорию", "Kateqoriya əlavə et"],
  "Platform ekle": ["Platform ekle", "Add platform", "Добавить платформу", "Platform əlavə et"],
  "Kaydı düzenle": ["Kaydı düzenle", "Edit record", "Редактировать запись", "Qeydi redaktə et"],
  "Değişiklikler bağlı veritabanına kaydedilir.": ["Değişiklikler bağlı veritabanına kaydedilir.", "Changes are saved to the connected database.", "Изменения сохраняются в подключённой базе данных.", "Dəyişikliklər qoşulmuş verilənlər bazasına yazılır."],
  "OYUN İNDİRME SEÇENEKLERİ": ["OYUN İNDİRME SEÇENEKLERİ", "GAME DOWNLOAD OPTIONS", "ВАРИАНТЫ ЗАГРУЗКИ ИГРЫ", "OYUN YÜKLƏMƏ SEÇİMLƏRİ"],
  "İndirme bağlantısı ekle": ["İndirme bağlantısı ekle", "Add download link", "Добавить ссылку для загрузки", "Yükləmə keçidi əlavə et"],
  "Bu bölüm isteğe bağlıdır. Bağlantı eklemeyecekseniz boş bırakın; bir bağlantı eklerken başlık ve indirme URL'si girin. Platform, kaynak, dosya boyutu, sürüm ve dil alanları isteğe bağlıdır. Boş bağlantı satırları kaydedilmez.": ["Bu bölüm isteğe bağlıdır. Bağlantı eklemeyecekseniz boş bırakın; bir bağlantı eklerken başlık ve indirme URL'si girin. Platform, kaynak, dosya boyutu, sürüm ve dil alanları isteğe bağlıdır. Boş bağlantı satırları kaydedilmez.", "This section is optional. Leave it blank if you do not need a link. To add one, enter a title and download URL. Platform, source, file size, version and language are optional; empty rows are not saved.", "Этот раздел необязателен. Оставьте его пустым, если ссылка не нужна. Для добавления укажите название и URL загрузки. Платформа, источник, размер файла, версия и язык необязательны; пустые строки не сохраняются.", "Bu bölmə istəyə bağlıdır. Keçid lazım deyilsə boş saxlayın. Əlavə etmək üçün başlıq və yükləmə URL-i daxil edin. Platforma, mənbə, fayl ölçüsü, versiya və dil seçimləri istəyə bağlıdır; boş sətirlər saxlanmır."],
  "YAYINLAMA": ["YAYINLAMA", "PUBLISHING", "ПУБЛИКАЦИЯ", "DƏRC ETMƏ"],
  "Kayıt durumu": ["Kayıt durumu", "Record status", "Статус записи", "Qeyd statusu"],
  "Canlı veritabanına kaydetmeden önce değişikliklerinizi gözden geçirin.": ["Canlı veritabanına kaydetmeden önce değişikliklerinizi gözden geçirin.", "Review your changes before saving to the live database.", "Проверьте изменения перед сохранением в рабочую базу данных.", "Canlı verilənlər bazasına yazmazdan əvvəl dəyişiklikləri yoxlayın."],
  "GÜVENLİ İÇERİK": ["GÜVENLİ İÇERİK", "SAFE CONTENT", "БЕЗОПАСНЫЙ КОНТЕНТ", "TƏHLÜKƏSİZ MƏZMUN"],
  "Yalnızca sahibi olduğunuz veya dağıtım izniniz bulunan görsel ve videoları kullanın. İndirme bağlantıları resmî ya da izinli kaynaklara yönlendirmelidir.": ["Yalnızca sahibi olduğunuz veya dağıtım izniniz bulunan görsel ve videoları kullanın. İndirme bağlantıları resmî ya da izinli kaynaklara yönlendirmelidir.", "Only use images and videos you own or are authorized to distribute. Download links must point to official or authorized sources.", "Используйте только изображения и видео, которыми владеете или имеете право распространять. Ссылки должны вести на официальные или разрешённые источники.", "Yalnız sahib olduğunuz və ya yayımına icazəniz olan şəkil və videolardan istifadə edin. Yükləmə keçidləri rəsmi və ya icazəli mənbələrə yönəlməlidir."],
  "Türkçe yedek metin kullanılır.": ["Türkçe yedek metin kullanılır.", "Turkish text is used as the fallback.", "При отсутствии перевода используется турецкий текст.", "Tərcümə olmadıqda türk dilində mətn göstərilir."],
  "GÜVENLİ YÖNETİCİ GİRİŞİ": ["GÜVENLİ YÖNETİCİ GİRİŞİ", "SECURE ADMIN SIGN-IN", "БЕЗОПАСНЫЙ ВХОД АДМИНИСТРАТОРА", "TƏHLÜKƏSİZ İDARƏÇİ GİRİŞİ"],
  "YÖNETİM MERKEZİ": ["YÖNETİM MERKEZİ", "ADMINISTRATION CENTER", "ЦЕНТР УПРАВЛЕНИЯ", "İDARƏETMƏ MƏRKƏZİ"],
  "Tekrar hoş geldiniz.": ["Tekrar hoş geldiniz.", "Welcome back.", "С возвращением!", "Yenidən xoş gəlmisiniz."],
  "E-posta adresi": ["E-posta adresi", "Email address", "Адрес электронной почты", "E-poçt ünvanı"],
  "Şifre": ["Şifre", "Password", "Пароль", "Şifrə"],
  "Şifrenizi mi unuttunuz?": ["Şifrenizi mi unuttunuz?", "Forgot your password?", "Забыли пароль?", "Şifrənizi unutmusunuz?"],
  "Yönetici hesapları Supabase Auth üzerinden güvenli şekilde oluşturulur. Herkese açık yönetici kaydı kapalıdır.": ["Yönetici hesapları Supabase Auth üzerinden güvenli şekilde oluşturulur. Herkese açık yönetici kaydı kapalıdır.", "Admin accounts are created securely through Supabase Auth. Public admin registration is disabled.", "Учётные записи администраторов безопасно создаются через Supabase Auth. Открытая регистрация администраторов отключена.", "İdarəçi hesabları Supabase Auth vasitəsilə təhlükəsiz yaradılır. Açıq idarəçi qeydiyyatı bağlıdır."],
  "Önce yönetici e-posta adresinizi girin.": ["Önce yönetici e-posta adresinizi girin.", "Enter your admin email address first.", "Сначала введите адрес электронной почты администратора.", "Əvvəlcə idarəçi e-poçt ünvanınızı daxil edin."],
  "Şifreler eşleşmiyor.": ["Şifreler eşleşmiyor.", "Passwords do not match.", "Пароли не совпадают.", "Parollar uyğun gəlmir."],
  "Şifreniz güncellendi. Yeni şifrenizle giriş yapın.": ["Şifreniz güncellendi. Yeni şifrenizle giriş yapın.", "Your password was updated. Sign in with your new password.", "Пароль обновлён. Войдите с новым паролем.", "Şifrəniz yeniləndi. Yeni şifrənizlə daxil olun."],
  "Şifreyi güncelle": ["Şifreyi güncelle", "Update password", "Обновить пароль", "Şifrəni yenilə"],
  "Yeni şifre": ["Yeni şifre", "New password", "Новый пароль", "Yeni şifrə"],
  "Şifreyi doğrulayın": ["Şifreyi doğrulayın", "Confirm password", "Подтвердите пароль", "Şifrəni təsdiqləyin"],
  "KURULUM GEREKLİ": ["KURULUM GEREKLİ", "SETUP REQUIRED", "ТРЕБУЕТСЯ НАСТРОЙКА", "QURAŞDIRMA TƏLƏB OLUNUR"],
  "Çalışma alanınızı": ["Çalışma alanınızı", "Connect your", "Подключите", "İş sahənizi"],
  "bağlayın.": ["bağlayın.", "workspace.", "рабочую область.", "qoşun."],
  "Supabase proje URL'sini ve herkese açık anon anahtarını": ["Supabase proje URL'sini ve herkese açık anon anahtarını", "Add the Supabase project URL and public anon key to", "Добавьте URL проекта Supabase и публичный anon-ключ в", "Supabase layihə URL-sini və açıq anon açarını"],
  "dosyasına ekleyin, ardından": ["dosyasına ekleyin, ardından", "to the file, then", "в файл, затем", "fayla əlavə edin, sonra"],
  "İlk yönetici rolünü verin": ["İlk yönetici rolünü verin", "Grant the first admin role", "Назначьте первую роль администратора", "İlk idarəçi rolunu verin"],
  "Hesap güvenliği": ["Hesap güvenliği", "Account security", "Безопасность аккаунта", "Hesab təhlükəsizliyi"],
  "Yönetici rolü": ["Yönetici rolü", "Admin role", "Роль администратора", "İdarəçi rolu"],
  "Yeni kullanıcı": ["Yeni kullanıcı", "New user", "Новый пользователь", "Yeni istifadəçi"],
  "Yayınlanmış oyunlar": ["Yayınlanmış oyunlar", "Published games", "Опубликованные игры", "Dərc olunmuş oyunlar"],
  "Bekleyen inceleme": ["Bekleyen inceleme", "Pending review", "Ожидает проверки", "Gözləyən rəy"],
  "Açık şikâyet": ["Açık şikâyet", "Open report", "Открытая жалоба", "Açıq şikayət"],
  "Her satıra bir değer": ["Her satıra bir değer", "One value per line", "Одно значение в строке", "Hər sətirdə bir dəyər"],
  "Küçük harf, rakam ve kısa çizgi kullanın.": ["Küçük harf, rakam ve kısa çizgi kullanın.", "Use lowercase letters, numbers and hyphens.", "Используйте строчные буквы, цифры и дефисы.", "Kiçik hərflər, rəqəmlər və defislərdən istifadə edin."],
  "kapak görseli": ["kapak görseli", "cover image", "обложка игры", "üz qabığı şəkli"],
  "sepete ekle": ["sepete ekle", "add to cart", "добавить в корзину", "səbətə əlavə et"],
  "oyun sepette": ["oyun sepette", "games in cart", "игр в корзине", "oyun səbətdədir"],
  "apply": ["uygulayın", "apply", "примените", "tətbiq edin"],
  "then visit /admin to publish games. No demo records are shown as live content.": ["ardından oyunları yayınlamak için /admin adresini ziyaret edin. Demo kayıtları gerçek içerik olarak gösterilmez.", "then visit /admin to publish games. No demo records are shown as live content.", "затем перейдите на /admin, чтобы опубликовать игры. Демозаписи не выдаются за реальный контент.", "sonra oyunları dərc etmək üçün /admin ünvanına keçin. Demo qeydləri real məzmun kimi göstərilmir."],
  "Homepage banners": ["Ana sayfa bannerları", "Homepage banners", "Баннеры главной страницы", "Ana səhifə bannerləri"],
  "Show banner": ["Bannerı göster", "Show banner", "Показать баннер", "Banneri göstər"],
  "Adventure": ["Macera", "Adventure", "Приключения", "Macəra"],
  "Racing": ["Yarış", "Racing", "Гонки", "Yarış"],
  "Sports": ["Spor", "Sports", "Спорт", "İdman"],
  "Horror": ["Korku", "Horror", "Ужасы", "Qorxu"],
  "Fighting": ["Dövüş", "Fighting", "Файтинг", "Döyüş"],
  "Simulation": ["Simülasyon", "Simulation", "Симулятор", "Simulyasiya"],
  "Strategy": ["Strateji", "Strategy", "Стратегия", "Strategiya"],
  "RPG": ["RPG", "RPG", "RPG", "RPG"],
  "Open World": ["Açık dünya", "Open World", "Открытый мир", "Açıq dünya"],
  "Survival": ["Hayatta kalma", "Survival", "Выживание", "Sağ qalma"],
  "Multiplayer": ["Çok oyunculu", "Multiplayer", "Многопользовательская", "Çoxnəfərli"],
  "Shooting": ["Nişancı", "Shooting", "Шутер", "Atış"],
  "Puzzle": ["Bulmaca", "Puzzle", "Головоломка", "Tapmaca"],
  "Arcade": ["Atari", "Arcade", "Аркада", "Arkada"],
  "Featured Games": ["Öne çıkan oyunlar", "Featured Games", "Рекомендуемые игры", "Seçilmiş oyunlar"],
  "Trending Now": ["Şimdi trend", "Trending Now", "Сейчас в тренде", "İndi trenddə"],
  "Popular Games": ["Popüler oyunlar", "Popular Games", "Популярные игры", "Populyar oyunlar"],
  "Recently Added": ["Son eklenenler", "Recently Added", "Недавно добавленные", "Yeni əlavə olunanlar"],
  "GAMEEXORA — Oyunlar, seçilmiş dünyalar": ["GAMEEXORA — Oyunlar, seçilmiş dünyalar", "GAMEEXORA — Games, selected worlds", "GAMEEXORA — Игры и избранные миры", "GAMEEXORA — Oyunlar və seçilmiş dünyalar"],
  "GAMEEXORA ana sayfa": ["GAMEEXORA ana sayfa", "GAMEEXORA homepage", "Главная страница GAMEEXORA", "GAMEEXORA ana səhifə"],
  "All news": ["Tüm haberler", "All news", "Все новости", "Bütün xəbərlər"],
  "Action": ["Aksiyon", "Action", "Экшен", "Aksiyon"],
  "Ana sayfa bannerları": ["Ana sayfa bannerları", "Homepage banners", "Баннеры главной страницы", "Ana səhifə bannerləri"],
  "Görüntüleme sırası": ["Görüntüleme sırası", "Display order", "Порядок отображения", "Göstərilmə sırası"],
  "Kısa ad": ["Kısa ad", "Slug", "Короткое имя", "Qısa ad"],
  "Sıra": ["Sıra", "Order", "Порядок", "Sıra"],
  "İnceleme başlığı": ["İnceleme başlığı", "Review title", "Заголовок отзыва", "Rəy başlığı"],
  "İnceleme metni": ["İnceleme metni", "Review text", "Текст отзыва", "Rəy mətni"],
  "Giriş yapılıyor…": ["Giriş yapılıyor…", "Signing in…", "Вход…", "Daxil olunur…"],
  "Kaydediliyor…": ["Kaydediliyor…", "Saving…", "Сохранение…", "Saxlanılır…"],
  "Görseller ve videolar yükleniyor…": ["Görseller ve videolar yükleniyor…", "Loading images and videos…", "Загрузка изображений и видео…", "Şəkillər və videolar yüklənir…"],
  "Dosya seçin": ["Dosya seçin", "Choose a file", "Выберите файл", "Fayl seçin"],
  "Etkinleştir": ["Etkinleştir", "Activate", "Активировать", "Aktivləşdir"],
  "Kullanıcı hesabı": ["Kullanıcı hesabı", "User account", "Учётная запись", "İstifadəçi hesabı"],
  "Görünen ad": ["Görünen ad", "Display name", "Отображаемое имя", "Görünən ad"],
  "E-posta": ["E-posta", "Email", "Электронная почта", "E-poçt"],
  "Kayıt tarihi": ["Kayıt tarihi", "Registration date", "Дата регистрации", "Qeydiyyat tarixi"],
  "Gönderilme tarihi": ["Gönderilme tarihi", "Submitted", "Дата отправки", "Göndərilmə tarixi"],
  "Yayın tarihi": ["Yayın tarihi", "Publication date", "Дата публикации", "Dərc tarixi"],
  "Özet": ["Özet", "Summary", "Краткое содержание", "Xülasə"],
  "Haber": ["Haber", "Article", "Статья", "Xəbər"],
  "Video": ["Video", "Video", "Видео", "Video"],
  "Görsel": ["Görsel", "Image", "Изображение", "Şəkil"],
  "Kapak": ["Kapak", "Cover", "Обложка", "Üz qabığı"],
  "Kapak görseli": ["Kapak görseli", "Cover image", "Изображение обложки", "Üz qabığı şəkli"],
  "Oyun videosu": ["Oyun videosu", "Gameplay video", "Видео игрового процесса", "Oyun videosu"],
  "Kullanıcı incelemeleri": ["Kullanıcı incelemeleri", "User reviews", "Отзывы пользователей", "İstifadəçi rəyləri"],
  "Social link": ["Sosyal bağlantı", "Social link", "Социальная ссылка", "Sosial keçid"],
  "External destination": ["Harici hedef", "External destination", "Внешняя ссылка", "Xarici keçid"],
  "GAMEEXORA — Games, selected worlds": ["GAMEEXORA — Oyunlar, seçilmiş dünyalar", "GAMEEXORA — Games, selected worlds", "GAMEEXORA — Игры и избранные миры", "GAMEEXORA — Oyunlar və seçilmiş dünyalar"],
  "Discover games, news and curated collections at GAMEEXORA.": ["GAMEEXORA'da oyunları, haberleri ve özenle seçilmiş koleksiyonları keşfedin.", "Discover games, news and curated collections at GAMEEXORA.", "Откройте для себя игры, новости и подборки на GAMEEXORA.", "GAMEEXORA-da oyunları, xəbərləri və seçilmiş kolleksiyaları kəşf edin."],
  "A curated home for games and the worlds behind them.": ["Oyunlar ve onların dünyaları için özenle seçilmiş bir adres.", "A curated home for games and the worlds behind them.", "Место с тщательно подобранными играми и их мирами.", "Oyunlar və onların dünyaları üçün seçilmiş məkan."],
  "Yayındaki oyunlar": ["Yayındaki oyunlar", "Published games", "Опубликованные игры", "Dərc olunmuş oyunlar"],
  "Açık şikâyetler": ["Açık şikâyetler", "Open reports", "Открытые жалобы", "Açıq şikayətlər"],
  "bekleyen inceleme": ["bekleyen inceleme", "pending reviews", "ожидающих отзывов", "gözləyən rəylər"],
  "açık şikâyet": ["açık şikâyet", "open reports", "открытых жалоб", "açıq şikayət"],
  "Görsel URL'leri ekleyin veya oyun görsellerinizi yükleyin.": ["Görsel URL'leri ekleyin veya oyun görsellerinizi yükleyin.", "Add image URLs or upload game artwork.", "Добавляйте URL изображений или загружайте иллюстрации игр.", "Şəkil URL-ləri əlavə edin və ya oyun təsvirlərini yükləyin."],
  "YouTube oynanış videolarını yönetin.": ["YouTube oynanış videolarını yönetin.", "Manage YouTube gameplay videos.", "Управляйте видео игрового процесса на YouTube.", "YouTube oyun videolarını idarə edin."],
  "İzinli indirme ve resmî bilgi bağlantılarını yönetin.": ["İzinli indirme ve resmî bilgi bağlantılarını yönetin.", "Manage authorized download and official information links.", "Управляйте разрешёнными ссылками на загрузку и официальную информацию.", "İcazəli yükləmə və rəsmi məlumat keçidlərini idarə edin."],
  "Duyarlı ana sayfa bannerlarını planlayın.": ["Duyarlı ana sayfa bannerlarını planlayın.", "Schedule responsive homepage banners.", "Планируйте адаптивные баннеры главной страницы.", "Uyğunlaşan ana səhifə bannerlərini planlaşdırın."],
  "Oyun haberleri yazın, planlayın ve yayınlayın.": ["Oyun haberleri yazın, planlayın ve yayınlayın.", "Write, schedule and publish gaming news.", "Пишите, планируйте и публикуйте игровые новости.", "Oyun xəbərləri yazın, planlaşdırın və dərc edin."],
  "Ana sayfada gösterilen bölüm başlıklarını, sıralamayı ve öne çıkan oyunları yönetin.": ["Ana sayfada gösterilen bölüm başlıklarını, sıralamayı ve öne çıkan oyunları yönetin.", "Manage homepage section titles, ordering and featured games.", "Управляйте заголовками, порядком разделов и рекомендуемыми играми на главной странице.", "Ana səhifə bölmə başlıqlarını, sıralamanı və seçilmiş oyunları idarə edin."],
  "Site kimliğini, meta verileri, iletişim ve sosyal medya ayarlarını yönetin.": ["Site kimliğini, meta verileri, iletişim ve sosyal medya ayarlarını yönetin.", "Manage site identity, metadata, contact and social settings.", "Управляйте идентификацией сайта, метаданными, контактами и социальными сетями.", "Sayt kimliyini, meta məlumatları, əlaqə və sosial media parametrlərini idarə edin."],
  "Yönetici işlemlerinin denetlenebilir kaydı.": ["Yönetici işlemlerinin denetlenebilir kaydı.", "Auditable record of administrator actions.", "Аудируемый журнал действий администраторов.", "İdarəçi əməliyyatlarının yoxlanıla bilən qeydi."],
  "Her oyun için ekran görüntülerini ve gömülü oynanış videolarını yönetin.": ["Her oyun için ekran görüntülerini ve gömülü oynanış videolarını yönetin.", "Manage screenshots and embedded gameplay videos for each game.", "Управляйте скриншотами и встроенными видео игрового процесса для каждой игры.", "Hər oyun üçün ekran görüntülərini və yerləşdirilmiş oyun videolarını idarə edin."],
  "URL kısa adı": ["URL kısa adı", "URL slug", "Короткий URL", "URL qısa adı"],
  "Arka plan görseli": ["Arka plan görseli", "Background image", "Фоновое изображение", "Fon şəkli"],
  "Sürüm": ["Sürüm", "Version", "Версия", "Versiya"],
  "Görüntüleme": ["Görüntüleme", "Views", "Просмотры", "Baxışlar"],
  "Kategori görseli": ["Kategori görseli", "Category image", "Изображение категории", "Kateqoriya şəkli"],
  "Simge URL'si": ["Simge URL'si", "Icon URL", "URL значка", "İkon URL-i"],
  "Platform logosu": ["Platform logosu", "Platform logo", "Логотип платформы", "Platform loqosu"],
  "Platform bannerı": ["Platform bannerı", "Platform banner", "Баннер платформы", "Platform banneri"],
  "Görsel URL'si veya dosya yükle": ["Görsel URL'si veya dosya yükle", "Image URL or upload a file", "URL изображения или загрузите файл", "Şəkil URL-i və ya fayl yükləyin"],
  "Kapak görseli yap": ["Kapak görseli yap", "Set as cover image", "Сделать обложкой", "Üz qabığı şəkli et"],
  "YouTube URL'si": ["YouTube URL'si", "YouTube URL", "URL YouTube", "YouTube URL-i"],
  "Yayın başlangıcı": ["Yayın başlangıcı", "Publish start", "Начало публикации", "Dərcin başlanğıcı"],
  "Yayın bitişi": ["Yayın bitişi", "Publish end", "Окончание публикации", "Dərcin bitməsi"],
  "Masaüstü görseli": ["Masaüstü görseli", "Desktop image", "Изображение для компьютера", "Masaüstü şəkli"],
  "Mobil görsel": ["Mobil görsel", "Mobile image", "Мобильное изображение", "Mobil şəkil"],
  "Buton metni": ["Buton metni", "Button text", "Текст кнопки", "Düymə mətni"],
  "Puan (1–5)": ["Puan (1–5)", "Rating (1–5)", "Оценка (1–5)", "Reytinq (1–5)"],
  "Moderasyon durumu": ["Moderasyon durumu", "Moderation status", "Статус модерации", "Moderasiya statusu"],
  "İçinde ara...": ["İçinde ara...", "Search...", "Поиск...", "İçində axtar..."],
  "Dosyayı yükle": ["Dosyayı yükle", "Upload file", "Загрузить файл", "Faylı yüklə"],
  "Resmî indirme": ["Resmî indirme", "Official download", "Официальная загрузка", "Rəsmi yükləmə"],
  "Platform (isteğe bağlı)": ["Platform (isteğe bağlı)", "Platform (optional)", "Платформа (необязательно)", "Platforma (istəyə bağlı)"],
  "Kaynak adı (isteğe bağlı)": ["Kaynak adı (isteğe bağlı)", "Source name (optional)", "Название источника (необязательно)", "Mənbə adı (istəyə bağlı)"],
  "Dosya boyutu (isteğe bağlı)": ["Dosya boyutu (isteğe bağlı)", "File size (optional)", "Размер файла (необязательно)", "Fayl ölçüsü (istəyə bağlı)"],
  "Görüntüleme sırası (otomatik)": ["Görüntüleme sırası (otomatik)", "Display order (automatic)", "Порядок отображения (автоматически)", "Göstərilmə sırası (avtomatik)"],
  "All years": ["Tüm yıllar", "All years", "Все годы", "Bütün illər"],
  "Any price": ["Tüm fiyatlar", "Any price", "Любая цена", "İstənilən qiymət"],
  "Free": ["Ücretsiz", "Free", "Бесплатно", "Pulsuz"],
  "Paid": ["Ücretli", "Paid", "Платно", "Ödənişli"],
  "Sort games": ["Oyunları sırala", "Sort games", "Сортировать игры", "Oyunları sırala"],
  "Release date": ["Çıkış tarihi", "Release date", "Дата выхода", "Buraxılış tarixi"],
  "Popularity": ["Popülerlik", "Popularity", "Популярность", "Populyarlıq"],
  "Name": ["Ad", "Name", "Название", "Ad"],
  "Price: low to high": ["Fiyat: düşükten yükseğe", "Price: low to high", "Цена: по возрастанию", "Qiymət: ucuzdan bahaya"],
  "Price: high to low": ["Fiyat: yüksekten düşüğe", "Price: high to low", "Цена: по убыванию", "Qiymət: bahadan ucuza"],
  "Add to favorites": ["Favorilere ekle", "Add to favorites", "Добавить в избранное", "Seçilmişlərə əlavə et"],
  "Remove from favorites": ["Favorilerden çıkar", "Remove from favorites", "Удалить из избранного", "Seçilmişlərdən sil"],
  "Sign in to save favorite games.": ["Favori oyunları kaydetmek için giriş yapın.", "Sign in to save favorite games.", "Войдите, чтобы сохранять игры.", "Sevimli oyunları saxlamaq üçün daxil olun."],
  "Favorite could not be updated:": ["Favori güncellenemedi:", "Favorite could not be updated:", "Не удалось обновить избранное:", "Seçilmiş oyunu yeniləmək mümkün olmadı:"],
  "Unable to load your profile:": ["Profiliniz yüklenemedi:", "Unable to load your profile:", "Не удалось загрузить профиль:", "Profilinizi yükləmək mümkün olmadı:"],
  "Display name must be between 1 and 60 characters.": ["Görünen ad 1–60 karakter olmalıdır.", "Display name must be between 1 and 60 characters.", "Имя должно содержать от 1 до 60 символов.", "Görünən ad 1–60 simvol olmalıdır."],
  "Profile photo URL must use HTTP or HTTPS.": ["Profil fotoğrafı URL'si HTTP veya HTTPS kullanmalıdır.", "Profile photo URL must use HTTP or HTTPS.", "URL фотографии профиля должна использовать HTTP или HTTPS.", "Profil şəklinin URL-i HTTP və ya HTTPS olmalıdır."],
  "Choose a supported image under 10 MB.": ["10 MB'dan küçük desteklenen bir görsel seçin.", "Choose a supported image under 10 MB.", "Выберите поддерживаемое изображение размером до 10 МБ.", "10 MB-dan kiçik dəstəklənən şəkil seçin."],
  "Profile updated.": ["Profil güncellendi.", "Profile updated.", "Профиль обновлён.", "Profil yeniləndi."],
  "Profile update failed:": ["Profil güncellenemedi:", "Profile update failed:", "Не удалось обновить профиль:", "Profil yenilənmədi:"],
  "No favorite games yet.": ["Henüz favori oyun yok.", "No favorite games yet.", "Пока нет избранных игр.", "Hələ seçilmiş oyun yoxdur."],
  "Explore games": ["Oyunları keşfet", "Explore games", "Найти игры", "Oyunları kəşf et"],
  "Game": ["Oyun", "Game", "Игра", "Oyun"],
  "No activity yet.": ["Henüz etkinlik yok.", "No activity yet.", "Активности пока нет.", "Hələ fəaliyyət yoxdur."],
  "Game information": ["Oyun bilgileri", "Game information", "Информация об игре", "Oyun məlumatları"],
  "Age rating": ["Yaş derecelendirmesi", "Age rating", "Возрастной рейтинг", "Yaş reytinqi"],
  "Developer": ["Geliştirici", "Developer", "Разработчик", "Tərtibatçı"],
  "Publisher": ["Yayıncı", "Publisher", "Издатель", "Nəşriyyatçı"],
  "Price category": ["Fiyat kategorisi", "Price category", "Категория цены", "Qiymət kateqoriyası"],
  "Official website": ["Resmî web sitesi", "Official website", "Официальный сайт", "Rəsmi veb-sayt"],
  "Visit official website": ["Resmî web sitesini ziyaret et", "Visit official website", "Перейти на официальный сайт", "Rəsmi veb-sayta keç"],
  "System requirements": ["Sistem gereksinimleri", "System requirements", "Системные требования", "Sistem tələbləri"],
  "Related games": ["Benzer oyunlar", "Related games", "Похожие игры", "Oxşar oyunlar"],
  "Breadcrumb": ["Sayfa yolu", "Breadcrumb", "Навигационная цепочка", "Naviqasiya yolu"],
  "Home": ["Ana sayfa", "Home", "Главная", "Ana səhifə"],
  "pending": ["Onay bekliyor", "Pending", "На рассмотрении", "Təsdiq gözləyir"],
  "published": ["Yayınlandı", "Published", "Опубликовано", "Dərc olunub"],
  "hidden": ["Gizli", "Hidden", "Скрыто", "Gizlədilib"],
  "Görünen ad": ["Görünen ad", "Display name", "Отображаемое имя", "Görünən ad"],
  "Profil şəkli URL-si": ["Profil fotoğrafı URL'si", "Profile photo URL", "URL фотографии профиля", "Profil şəklinin URL-i"],
  "Şəkil yüklə": ["Görsel yükle", "Upload image", "Загрузить изображение", "Şəkil yüklə"],
  "Profili yadda saxla": ["Profili kaydet", "Save profile", "Сохранить профиль", "Profili yadda saxla"],
  "Favorit oyunlar": ["Favori oyunlar", "Favorite games", "Избранные игры", "Seçilmiş oyunlar"],
  "Son fəaliyyət": ["Son etkinlik", "Recent activity", "Последняя активность", "Son fəaliyyət"],
  "Terms of Service": ["Kullanım Koşulları", "Terms of Service", "Условия использования", "İstifadə şərtləri"],
  "Cookie information": ["Çerez Bilgileri", "Cookie information", "Информация о файлах cookie", "Kukilər haqqında məlumat"],
  "Contact": ["İletişim", "Contact", "Контакты", "Əlaqə"],
  "Kullanım Koşulları": ["Kullanım Koşulları", "Terms of Service", "Условия использования", "İstifadə şərtləri"],
  "Çerez Bilgileri": ["Çerez Bilgileri", "Cookie information", "Информация о файлах cookie", "Kukilər haqqında məlumat"],
  "İletişim": ["İletişim", "Contact", "Контакты", "Əlaqə"],
  "Free-to-play games": ["Ücretsiz oyunlar", "Free-to-play games", "Бесплатные игры", "Pulsuz oyunlar"],
  "Latest gaming news": ["En son oyun haberleri", "Latest gaming news", "Последние новости игр", "Ən son oyun xəbərləri"]
};

function readStoredLocale() {
  try {
    const stored = localStorage.getItem("gameexora.locale");
    return localeOptions.includes(stored) ? stored : "tr";
  } catch (error) {
    console.warn("Could not read the saved language preference:", error);
    return "tr";
  }
}

let currentLocale = readStoredLocale();
const originalText = new WeakMap();
const originalAttributes = new WeakMap();
let observer;

export const getLocale = () => currentLocale;
export function localeLabelMarkup(locale) {
  const flag = {
    tr: '<rect width="60" height="30" fill="#e30a17"/><circle cx="25" cy="15" r="8" fill="#fff"/><circle cx="28" cy="14" r="6.4" fill="#e30a17"/><path d="m39 9 1.8 4 4.4.4-3.3 2.9 1 4.3-3.9-2.3-3.8 2.3.9-4.3-3.2-2.9 4.3-.4z" fill="#fff"/>',
    en: '<rect width="60" height="30" fill="#012169"/><path d="m0 0 60 30m0-30L0 30" stroke="#fff" stroke-width="7"/><path d="m0 0 60 30m0-30L0 30" stroke="#c8102e" stroke-width="3"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="11"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/>',
    ru: '<rect width="60" height="10" fill="#fff"/><rect y="10" width="60" height="10" fill="#0039a6"/><rect y="20" width="60" height="10" fill="#d52b1e"/>',
    az: '<rect width="60" height="10" fill="#00b5e2"/><rect y="10" width="60" height="10" fill="#ef3340"/><rect y="20" width="60" height="10" fill="#00af66"/><circle cx="26" cy="15" r="5" fill="#fff"/><circle cx="28.5" cy="14" r="4" fill="#ef3340"/><path d="m37 10 1.4 3 3.3.3-2.5 2.2.7 3.2-2.9-1.7-2.9 1.7.7-3.2-2.4-2.2 3.2-.3z" fill="#fff"/>'
  }[locale];
  return `<span class="locale-label" data-no-translate><svg class="locale-flag" viewBox="0 0 60 30" aria-hidden="true" focusable="false">${flag}</svg><span>${localeNames[locale]}</span></span>`;
}

export function languagePickerMarkup() {
  const options = localeOptions.map(locale => `<button type="button" class="locale-option" role="option" data-locale-option="${locale}" aria-selected="${locale === currentLocale}">${localeLabelMarkup(locale)}</button>`).join("");
  return `<div class="locale-picker" data-locale-picker><button type="button" class="locale-picker-toggle" data-locale-toggle aria-label="Diller" aria-haspopup="listbox" aria-expanded="false"><span data-locale-current>${localeLabelMarkup(currentLocale)}</span><svg class="locale-picker-chevron" viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4"/></svg></button><div class="locale-picker-menu" role="listbox" aria-label="Diller" hidden>${options}</div></div>`;
}

export const t = value => {
  const translation = messages[String(value ?? "")];
  return translation?.[localeOptions.indexOf(currentLocale)] ?? String(value ?? "");
};

export function localizedContent(record, field) {
  const value = record?.translations?.[currentLocale]?.[field];
  if (typeof value === "string" && value.trim()) return value;
  const base = record?.translations?.tr?.[field];
  if (typeof base === "string" && base.trim()) return base;
  return record?.[field] ?? "";
}

export function formatDate(value, options = { dateStyle: "medium" }) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  if (options.dateStyle === "medium") {
    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(String(value));
    const year = isDateOnly ? Number(String(value).slice(0, 4)) : date.getFullYear();
    const month = isDateOnly ? Number(String(value).slice(5, 7)) - 1 : date.getMonth();
    const day = isDateOnly ? Number(String(value).slice(8, 10)) : date.getDate();
    const months = {
      az: ["yanvar","fevral","mart","aprel","may","iyun","iyul","avqust","sentyabr","oktyabr","noyabr","dekabr"],
      en: ["January","February","March","April","May","June","July","August","September","October","November","December"],
      ru: ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"],
      tr: ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"]
    };
    const names = months[currentLocale] || months.en;
    return currentLocale === "ru"
      ? `${day} ${names[month]} ${year} г.`
      : `${day} ${names[month]} ${year}`;
  }
  const locale = { az: "az-AZ", en: "en-US", ru: "ru-RU", tr: "tr-TR" }[currentLocale] || currentLocale;
  return new Intl.DateTimeFormat(locale, options).format(date);
}

export function formatCurrency(value, currency = "TRY") {
  return new Intl.NumberFormat(currentLocale, { style: "currency", currency }).format(Number(value) || 0);
}

function translatedText(value) {
  const leading = value.match(/^\s*/)?.[0] || "";
  const trailing = value.match(/\s*$/)?.[0] || "";
  const end = trailing.length ? value.length - trailing.length : value.length;
  const content = value.slice(leading.length, end);
  return `${leading}${t(content)}${trailing}`;
}

function localizeNode(node, refreshOriginals, preserveOriginals = false) {
  if (node.nodeType === Node.TEXT_NODE) {
    let source = originalText.get(node);
    if (source === undefined || refreshOriginals || (!preserveOriginals && node.nodeValue !== translatedText(source))) {
      source = node.nodeValue || "";
      originalText.set(node, source);
    }
    const translated = translatedText(source);
    if (node.nodeValue !== translated) node.nodeValue = translated;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const element = node;
  if (["SCRIPT", "STYLE"].includes(element.tagName) || element.hasAttribute("data-no-translate")) return;
  const attributes = ["aria-label", "aria-placeholder", "placeholder", "title"];
  let saved = originalAttributes.get(element);
  if (!saved) {
    saved = new Map();
    originalAttributes.set(element, saved);
  }
  for (const name of attributes) {
    if (!element.hasAttribute(name)) continue;
    if (!saved.has(name) || refreshOriginals || (!preserveOriginals && element.getAttribute(name) !== t(saved.get(name)))) {
      saved.set(name, element.getAttribute(name));
    }
    element.setAttribute(name, t(saved.get(name)));
  }
  if (element.tagName === "TEXTAREA") return;
  for (const child of element.childNodes) localizeNode(child, refreshOriginals, preserveOriginals);
}

export function localizeDocument(refreshOriginals = false, preserveOriginals = false) {
  document.documentElement.lang = currentLocale;
  document.querySelectorAll("[data-locale-picker]").forEach(picker => {
    const current = picker.querySelector("[data-locale-current]");
    if (current) current.innerHTML = localeLabelMarkup(currentLocale);
    picker.querySelectorAll("[data-locale-option]").forEach(option => {
      option.setAttribute("aria-selected", String(option.dataset.localeOption === currentLocale));
    });
  });
  localizeNode(document.body, refreshOriginals, preserveOriginals);
  const title = document.querySelector("title");
  if (title) localizeNode(title, refreshOriginals, preserveOriginals);
}

export function setLocale(locale) {
  if (!localeOptions.includes(locale) || locale === currentLocale) return;
  currentLocale = locale;
  try {
    localStorage.setItem("gameexora.locale", locale);
  } catch (error) {
    console.error("Could not save the language preference:", error);
  }
  localizeDocument(false, true);
  document.dispatchEvent(new CustomEvent("localechange", { detail: { locale } }));
}

export function initializeI18n() {
  document.addEventListener("click", event => {
    const option = event.target.closest("[data-locale-option]");
    if (option) {
      setLocale(option.dataset.localeOption);
      const picker = option.closest("[data-locale-picker]");
      picker.querySelector(".locale-picker-menu").hidden = true;
      const toggle = picker.querySelector("[data-locale-toggle]");
      toggle?.setAttribute("aria-expanded", "false");
      toggle?.focus();
      return;
    }

    const toggle = event.target.closest("[data-locale-toggle]");
    if (toggle) {
      const picker = toggle.closest("[data-locale-picker]");
      const menu = picker.querySelector(".locale-picker-menu");
      const open = menu.hidden;
      document.querySelectorAll(".locale-picker-menu").forEach(item => item.hidden = true);
      document.querySelectorAll("[data-locale-toggle]").forEach(item => item.setAttribute("aria-expanded", "false"));
      if (open) {
        menu.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
        menu.querySelector('[aria-selected="true"]')?.focus();
      }
      return;
    }

    if (!event.target.closest("[data-locale-picker]")) {
      document.querySelectorAll(".locale-picker-menu").forEach(item => item.hidden = true);
      document.querySelectorAll("[data-locale-toggle]").forEach(item => item.setAttribute("aria-expanded", "false"));
    }
  });
  document.addEventListener("keydown", event => {
    const option = event.target.closest("[data-locale-option]");
    const toggle = event.target.closest("[data-locale-toggle]");
    if (event.key === "Escape" && (option || toggle)) {
      const picker = (option || toggle).closest("[data-locale-picker]");
      picker.querySelector(".locale-picker-menu").hidden = true;
      picker.querySelector("[data-locale-toggle]").setAttribute("aria-expanded", "false");
      picker.querySelector("[data-locale-toggle]").focus();
    } else if (toggle && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      const picker = toggle.closest("[data-locale-picker]");
      const menu = picker.querySelector(".locale-picker-menu");
      menu.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      menu.querySelector('[aria-selected="true"]')?.focus();
    } else if (option && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      const options = [...option.closest(".locale-picker-menu").querySelectorAll("[data-locale-option]")];
      const index = options.indexOf(option);
      options[(index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length].focus();
    }
  });
  localizeDocument(true);
  observer?.disconnect();
  observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === "characterData") localizeNode(record.target, false);
      for (const node of record.addedNodes || []) localizeNode(node, false);
    }
  });
  observer.observe(document.body, { childList: true, characterData: true, subtree: true });
}
