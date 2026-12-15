const paragraph = text => ({ type: "paragraph", text });
const list = items => ({ type: "list", items });
const section = (heading, ...blocks) => ({ heading, blocks });

export const privacyPolicyContent = {
  tr: {
    title: "Gizlilik Politikası – GAMEEXORA",
    heading: "Gizlilik Politikası",
    updated: "Son güncelleme: 15 Aralık 2026",
    intro: "GAMEEXORA kullanıcılarının gizliliğine saygı duyar. Bu Gizlilik Politikası, web sitemizi kullanırken hangi bilgilerin toplanabileceğini, nasıl kullanıldığını ve nasıl korunduğunu açıklar.",
    sections: [
      section("1. Toplanan bilgiler",
        paragraph("GAMEEXORA'yı kullanırken aşağıdaki bilgiler toplanabilir:"),
        list([
          "Kayıt sırasında verilen kullanıcı adı ve e-posta adresi.",
          "Kullanıcı profili bilgileri.",
          "Sitede yayınlanan yorumlar ve değerlendirmeler.",
          "Kaydedilen ve favorilere eklenen oyunlar.",
          "Sitenin kullanımıyla ilgili teknik bilgiler.",
          "İlgili teknik ve güvenlik kayıtları aracılığıyla IP adresi ve tarayıcı bilgileri."
        ]),
        paragraph("Bilgiler yalnızca sitenin ilgili özellikleri etkin olduğunda toplanır.")
      ),
      section("2. Bilgilerin kullanım amaçları",
        paragraph("Toplanan bilgiler aşağıdaki amaçlarla kullanılabilir:"),
        list([
          "Kullanıcı hesaplarını oluşturmak ve yönetmek.",
          "Site özelliklerinin düzgün çalışmasını sağlamak.",
          "Oyun değerlendirmelerini ve yorumlarını görüntülemek.",
          "Favori oyunları kaydetmek.",
          "Kullanıcı deneyimini iyileştirmek.",
          "Güvenliği sağlamak ve kötüye kullanımı önlemek."
        ])
      ),
      section("3. Harici bağlantılar ve üçüncü taraf siteler",
        paragraph("GAMEEXORA, çeşitli oyunlar için harici web sitelerine ait indirme ve bilgi bağlantıları sunabilir. Kullanıcılar bu bağlantılar aracılığıyla başka web sitelerine yönlendirilebilir."),
        paragraph("Lütfen şunları dikkate alın:"),
        list([
          "Harici sitelerin içeriği GAMEEXORA tarafından yönetilmez.",
          "Harici sitelerin gizlilik politikalarından ve kullanım kurallarından ilgili siteler sorumludur.",
          "Harici bir bağlantıya tıkladığınızda o sitenin kendi kuralları geçerli olur.",
          "Kullanıcıların kişisel bilgilerini harici kaynaklarda paylaşmadan önce ilgili sitelerin şartlarını incelemeleri önerilir."
        ])
      ),
      section("4. Çerezler (Cookies)",
        paragraph("Web sitesinin düzgün çalışması, kullanıcı tercihlerinin hatırlanması ve kullanım kolaylığının artırılması için çerezler kullanılabilir."),
        paragraph("Çerezler şu amaçlara hizmet edebilir:"),
        list([
          "Kullanıcı oturumunu yönetmek.",
          "Site tercihlerini hatırlamak.",
          "Güvenlik ve teknik özellikleri sağlamak.",
          "Analitik hizmeti etkinse site trafiğini analiz etmek."
        ]),
        paragraph("Kullanıcılar çerezleri tarayıcı ayarları üzerinden yönetebilir.")
      ),
      section("5. Bilgilerin korunması",
        paragraph("GAMEEXORA, kullanıcı bilgilerine yetkisiz erişimi, bilgilerin değiştirilmesini veya paylaşılmasını önlemek için uygun teknik ve kurumsal güvenlik önlemleri uygulamayı hedefler."),
        paragraph("Bununla birlikte, internet üzerinden yapılan veri aktarımının tamamen güvenli olduğunu garanti etmek mümkün değildir.")
      ),
      section("6. Bilgilerin üçüncü taraflarla paylaşılması",
        paragraph("Kullanıcıların kişisel bilgileri satılmaz."),
        paragraph("Bilgiler yalnızca gerekli olduğu ölçüde şu durumlarda paylaşılabilir:"),
        list([
          "Sitenin çalışması için kullanılan teknik hizmet sağlayıcılarla.",
          "Yasal bir zorunluluk olduğunda yetkili kamu kurumlarıyla.",
          "Site güvenliğini ve yasal faaliyetlerini korumak için gerekli durumlarda."
        ])
      ),
      section("7. Kullanıcı hakları",
        paragraph("Kullanıcılar, yürürlükteki mevzuata uygun olarak aşağıdaki haklara sahip olabilir:"),
        list([
          "Kişisel bilgilerine erişmek.",
          "Yanlış bilgilerin düzeltilmesini talep etmek.",
          "Bilgilerinin silinmesini talep etmek.",
          "Belirli bilgilerin işlenmesine itiraz etmek."
        ]),
        paragraph("Bu talepler için bizimle iletişime geçebilirsiniz.")
      ),
      section("8. Çocukların gizliliği",
        paragraph("GAMEEXORA, kişisel bilgilerin korunmasına özel önem verir. Yaş sınırlaması bulunan oyunlarla ilgili bilgiler gösterilebilir. Kullanıcılar oyunların yaş derecelendirmelerini dikkate almalıdır.")
      ),
      section("9. Gizlilik politikasındaki değişiklikler",
        paragraph("GAMEEXORA, bu Gizlilik Politikasını gerektiğinde güncelleyebilir. Değişiklikler bu sayfada yayınlandıkları tarihten itibaren yürürlüğe girer.")
      ),
      section("10. Bize ulaşın",
        paragraph("Gizlilik politikası, kişisel bilgilerin kullanımı veya bilgilerin silinmesiyle ilgili sorularınız için sitenin İletişim bölümünden bize ulaşabilirsiniz.")
      ),
      section("11. Reklamlar ve üçüncü taraf teknolojileri",
        paragraph("AdSense etkinleştirildiğinde Google, reklam sunmak, ölçmek ve kötüye kullanımı önlemek için çerezler veya benzer teknolojiler kullanabilir ve IP adresi, cihaz ve tarayıcı bilgileri gibi teknik verileri işleyebilir. Google ve yapılandırılmış onay yönetimi platformu, kendi gizlilik bildirimleri ve geçerli kurallar kapsamında veri işleyebilir."),
        paragraph("Kişiselleştirilmiş reklamlar yalnızca gerekli onay sinyalleri geçerli Google sertifikalı CMP üzerinden iletildiğinde sunulabilir. Kullanıcılar site altındaki reklam gizliliği ayarları bağlantısından tercihlerini yönetebilir. Reklamlar, AdSense ve site yapılandırması tamamlanmadıkça yüklenmez.")
      ),
      section("12. Canlı destek",
        paragraph("Canlı destek hizmeti Tawk.to tarafından sağlanır. Sohbeti kullanırken paylaştığınız mesajlar ve iletişim bilgileri ile hizmetin çalışması için gerekli teknik veriler Tawk.to tarafından kendi gizlilik ve çerez bildirimlerine uygun olarak işlenebilir.")
      )
    ],
    slogan: "GAMEEXORA – Gizliliğiniz bizim için önemli."
  },
  en: {
    title: "Privacy Policy – GAMEEXORA",
    heading: "Privacy Policy",
    updated: "Last updated: December 15, 2026",
    intro: "GAMEEXORA respects its users' privacy. This Privacy Policy explains what information may be collected when you use our website, how it is used, and how it is protected.",
    sections: [
      section("1. Information we may collect",
        paragraph("When you use GAMEEXORA, the following information may be collected:"),
        list([
          "The username and email address provided during registration.",
          "User profile information.",
          "Reviews and comments posted on the site.",
          "Games saved or added to favorites.",
          "Technical information related to the use of the site.",
          "IP address and browser information through relevant technical and security logs."
        ]),
        paragraph("Information is collected only when the relevant site features are enabled.")
      ),
      section("2. How information may be used",
        paragraph("Collected information may be used for the following purposes:"),
        list([
          "Creating and managing user accounts.",
          "Ensuring that site features work properly.",
          "Displaying game reviews and comments.",
          "Saving favorite games.",
          "Improving the user experience.",
          "Maintaining security and preventing misuse."
        ])
      ),
      section("3. External links and third-party websites",
        paragraph("GAMEEXORA may provide download and information links to external websites for various games. These links may direct users to other websites."),
        paragraph("Please note that:"),
        list([
          "External website content is not managed by GAMEEXORA.",
          "The external websites themselves are responsible for their privacy policies and terms of use.",
          "When you follow an external link, that website's own rules apply.",
          "Users are encouraged to review an external source's terms before providing personal information there."
        ])
      ),
      section("4. Cookies",
        paragraph("Cookies may be used to ensure the website works properly, remember user preferences, and improve ease of use."),
        paragraph("Cookies may be used to:"),
        list([
          "Manage user sessions.",
          "Remember site preferences.",
          "Provide security and technical features.",
          "Analyze site traffic if an analytics service is enabled."
        ]),
        paragraph("Users can manage cookies through their browser settings.")
      ),
      section("5. Protecting information",
        paragraph("GAMEEXORA aims to apply appropriate technical and organizational security measures to help prevent unauthorized access to, alteration of, or disclosure of user information."),
        paragraph("However, complete security of information transmitted over the internet cannot be guaranteed.")
      ),
      section("6. Sharing information with third parties",
        paragraph("Users' personal information is not sold."),
        paragraph("Information may be shared only to the extent necessary in the following cases:"),
        list([
          "With technical service providers used to operate the site.",
          "With authorized government authorities when legally required.",
          "When necessary to protect the site's security and lawful operation."
        ])
      ),
      section("7. User rights",
        paragraph("Subject to applicable law, users may have the right to:"),
        list([
          "Access their personal information.",
          "Request correction of inaccurate information.",
          "Request deletion of their information.",
          "Object to the processing of certain information."
        ]),
        paragraph("You can contact us to make these requests.")
      ),
      section("8. Children's privacy",
        paragraph("GAMEEXORA pays special attention to protecting personal information. Information about age-restricted games may be displayed. Users should take game age ratings into account.")
      ),
      section("9. Changes to this Privacy Policy",
        paragraph("GAMEEXORA may update this Privacy Policy when necessary. Changes take effect on the date they are published on this page.")
      ),
      section("10. Contact us",
        paragraph("For questions about this Privacy Policy, the use of personal information, or deletion of information, please contact us through the site's Contact section.")
      ),
      section("11. Advertising and third-party technologies",
        paragraph("When AdSense is enabled, Google may use cookies or similar technologies to serve and measure ads and prevent abuse, and may process technical data such as IP address, device, and browser information. Google and the configured consent management platform may process data under their own privacy notices and applicable rules."),
        paragraph("Personalized advertising may be served only when the required consent signals are provided through a Google-certified CMP. The CMP stores consent choices and lets users revisit or withdraw them through the advertising privacy settings link in the site footer. Advertising scripts are not loaded unless the AdSense and site configuration is complete.")
      ),
      section("12. Live chat",
        paragraph("The live chat service is provided by Tawk.to. Messages and contact details you submit through chat, along with technical data needed to operate the service, may be processed by Tawk.to under its own privacy and cookie notices.")
      )
    ],
    slogan: "GAMEEXORA – Your Privacy Matters."
  },
  ru: {
    title: "Политика конфиденциальности – GAMEEXORA",
    heading: "Политика конфиденциальности",
    updated: "Последнее обновление: 15 декабря 2026 года",
    intro: "GAMEEXORA уважает право пользователей на конфиденциальность. В этой Политике конфиденциальности объясняется, какие данные могут собираться при использовании нашего сайта, как они используются и как защищаются.",
    sections: [
      section("1. Собираемые данные",
        paragraph("При использовании GAMEEXORA могут собираться следующие данные:"),
        list([
          "Имя пользователя и адрес электронной почты, указанные при регистрации.",
          "Данные профиля пользователя.",
          "Отзывы и комментарии, опубликованные на сайте.",
          "Сохранённые игры и игры, добавленные в избранное.",
          "Технические данные, связанные с использованием сайта.",
          "IP-адрес и сведения о браузере, полученные из соответствующих технических журналов и журналов безопасности."
        ]),
        paragraph("Сбор данных осуществляется только при включённых соответствующих функциях сайта.")
      ),
      section("2. Цели использования данных",
        paragraph("Собранные данные могут использоваться для следующих целей:"),
        list([
          "Создание и управление учётными записями пользователей.",
          "Обеспечение корректной работы функций сайта.",
          "Отображение отзывов и комментариев об играх.",
          "Сохранение игр в избранном.",
          "Улучшение пользовательского опыта.",
          "Обеспечение безопасности и предотвращение злоупотреблений."
        ])
      ),
      section("3. Внешние ссылки и сторонние сайты",
        paragraph("GAMEEXORA может размещать ссылки на внешние сайты с материалами и загрузками для различных игр. По этим ссылкам пользователи могут переходить на другие сайты."),
        paragraph("Обратите внимание:"),
        list([
          "Содержимое внешних сайтов не контролируется GAMEEXORA.",
          "За политику конфиденциальности и правила использования внешних сайтов отвечают сами эти сайты.",
          "При переходе по внешней ссылке применяются правила соответствующего сайта.",
          "Перед предоставлением личных данных на внешних ресурсах пользователям рекомендуется ознакомиться с их условиями."
        ])
      ),
      section("4. Файлы cookie",
        paragraph("Файлы cookie могут использоваться для корректной работы сайта, сохранения пользовательских настроек и повышения удобства использования."),
        paragraph("Cookie могут служить для следующих целей:"),
        list([
          "Управление пользовательскими сеансами.",
          "Сохранение настроек сайта.",
          "Обеспечение функций безопасности и технических возможностей.",
          "Анализ посещаемости сайта, если включена служба аналитики."
        ]),
        paragraph("Пользователи могут управлять файлами cookie в настройках браузера.")
      ),
      section("5. Защита данных",
        paragraph("GAMEEXORA стремится применять надлежащие технические и организационные меры безопасности, чтобы предотвратить несанкционированный доступ к данным пользователей, их изменение или раскрытие."),
        paragraph("При этом невозможно гарантировать полную безопасность передачи данных через интернет.")
      ),
      section("6. Передача данных третьим лицам",
        paragraph("Личные данные пользователей не продаются."),
        paragraph("Данные могут передаваться только в необходимом объёме в следующих случаях:"),
        list([
          "Техническим поставщикам услуг, которые обеспечивают работу сайта.",
          "Уполномоченным государственным органам, если этого требует закон.",
          "Когда это необходимо для защиты безопасности сайта и его законной деятельности."
        ])
      ),
      section("7. Права пользователей",
        paragraph("В соответствии с действующим законодательством пользователи могут иметь право:"),
        list([
          "Получить доступ к своим личным данным.",
          "Потребовать исправления неверных данных.",
          "Потребовать удаления своих данных.",
          "Возразить против обработки определённых данных."
        ]),
        paragraph("Для подачи таких запросов свяжитесь с нами.")
      ),
      section("8. Конфиденциальность детей",
        paragraph("GAMEEXORA уделяет особое внимание защите личных данных. На сайте может указываться информация об играх с возрастными ограничениями. Пользователям следует учитывать возрастные рейтинги игр.")
      ),
      section("9. Изменения Политики конфиденциальности",
        paragraph("GAMEEXORA может при необходимости обновлять эту Политику конфиденциальности. Изменения вступают в силу с даты их публикации на этой странице.")
      ),
      section("10. Свяжитесь с нами",
        paragraph("Если у вас есть вопросы о Политике конфиденциальности, использовании личных данных или их удалении, обратитесь к нам через раздел «Контакты» на сайте.")
      ),
      section("11. Реклама и технологии третьих сторон",
        paragraph("Когда AdSense включён, Google может использовать файлы cookie или аналогичные технологии для показа и измерения рекламы и предотвращения злоупотреблений, а также обрабатывать технические данные, например IP-адрес, сведения об устройстве и браузере. Google и настроенная платформа управления согласием могут обрабатывать данные согласно собственным уведомлениям о конфиденциальности и применимым правилам."),
        paragraph("Персонализированная реклама может показываться только при передаче необходимых сигналов согласия через CMP, сертифицированную Google. CMP сохраняет выбор пользователей и позволяет повторно открыть настройки или отозвать согласие по ссылке конфиденциальности рекламы внизу сайта. Рекламные скрипты не загружаются, пока настройки AdSense и сайта не завершены.")
      ),
      section("12. Онлайн-чат",
        paragraph("Сервис онлайн-чата предоставляется Tawk.to. Сообщения и контактные данные, которые вы отправляете через чат, а также технические данные, необходимые для работы сервиса, могут обрабатываться Tawk.to согласно собственным уведомлениям о конфиденциальности и файлах cookie.")
      )
    ],
    slogan: "GAMEEXORA — Ваша конфиденциальность важна для нас."
  },
  az: {
    title: "Məxfilik Siyasəti – GAMEEXORA",
    heading: "Məxfilik Siyasəti",
    updated: "Son yenilənmə: 15 dekabr 2026",
    intro: "GAMEEXORA istifadəçilərinin məxfiliyinə hörmət edir. Bu Məxfilik Siyasəti veb-saytımızdan istifadə zamanı hansı məlumatların toplana biləcəyini, necə istifadə edildiyini və necə qorunduğunu izah edir.",
    sections: [
      section("1. Toplanan məlumatlar",
        paragraph("GAMEEXORA-dan istifadə zamanı aşağıdakı məlumatlar toplana bilər:"),
        list([
          "Qeydiyyat zamanı təqdim edilən istifadəçi adı və e-poçt ünvanı.",
          "İstifadəçi profili məlumatları.",
          "Saytda yazılan rəylər və şərhlər.",
          "Seçilmiş və favorilərə əlavə edilmiş oyunlar.",
          "Saytın istifadəsi ilə bağlı texniki məlumatlar.",
          "IP ünvanı və brauzer məlumatları, müvafiq texniki və təhlükəsizlik qeydləri vasitəsilə."
        ]),
        paragraph("Məlumatların toplanması yalnız saytın müvafiq funksiyaları aktiv olduqda həyata keçirilir.")
      ),
      section("2. Məlumatlardan istifadə məqsədi",
        paragraph("Toplanan məlumatlardan aşağıdakı məqsədlərlə istifadə edilə bilər:"),
        list([
          "İstifadəçi hesablarının yaradılması və idarə edilməsi.",
          "Saytın funksiyalarının düzgün işləməsinin təmin edilməsi.",
          "Oyun rəylərinin və şərhlərinin göstərilməsi.",
          "Favori oyunların yadda saxlanılması.",
          "İstifadəçi təcrübəsinin yaxşılaşdırılması.",
          "Təhlükəsizliyin təmin edilməsi və sui-istifadə hallarının qarşısının alınması."
        ])
      ),
      section("3. Xarici keçidlər və üçüncü tərəf saytları",
        paragraph("GAMEEXORA müxtəlif oyunlar üçün xarici veb-saytlara aid yükləmə və məlumat keçidləri təqdim edə bilər. Bu keçidlər vasitəsilə istifadəçilər başqa veb-saytlara yönləndirilə bilərlər."),
        paragraph("Nəzərinizə çatdırırıq ki:"),
        list([
          "Xarici saytların məzmunu GAMEEXORA tərəfindən idarə edilmir.",
          "Xarici saytların məxfilik siyasətinə və istifadə qaydalarına həmin saytlar cavabdehdir.",
          "Xarici keçidə daxil olduqda həmin saytın öz qaydaları tətbiq olunur.",
          "İstifadəçilərə xarici mənbələrdə şəxsi məlumatlarını təqdim etməzdən əvvəl həmin saytların şərtlərini nəzərdən keçirmələri tövsiyə olunur."
        ])
      ),
      section("4. Kukilər (Cookies)",
        paragraph("Veb-saytın düzgün işləməsi, istifadəçi seçimlərinin yadda saxlanılması və istifadə rahatlığının artırılması üçün kukilərdən istifadə edilə bilər."),
        paragraph("Kukilər aşağıdakı məqsədlərə xidmət edə bilər:"),
        list([
          "İstifadəçi sessiyasının idarə edilməsi.",
          "Sayt seçimlərinin yadda saxlanılması.",
          "Təhlükəsizlik və texniki funksiyaların təmin edilməsi.",
          "Sayt trafikinin təhlili, əgər analitika xidməti aktivdirsə."
        ]),
        paragraph("İstifadəçilər brauzer parametrləri vasitəsilə kukiləri idarə edə bilərlər.")
      ),
      section("5. Məlumatların qorunması",
        paragraph("GAMEEXORA istifadəçi məlumatlarının icazəsiz əldə edilməsinin, dəyişdirilməsinin və yayılmasının qarşısını almaq üçün uyğun texniki və təşkilati təhlükəsizlik tədbirləri tətbiq etməyi hədəfləyir."),
        paragraph("Bununla belə, internet üzərindən məlumat ötürülməsinin tam təhlükəsizliyinə zəmanət vermək mümkün deyil.")
      ),
      section("6. Məlumatların üçüncü tərəflərlə paylaşılması",
        paragraph("İstifadəçilərin şəxsi məlumatları satılmır."),
        paragraph("Məlumatlar yalnız aşağıdakı hallarda zəruri həcmdə paylaşılmış ola bilər:"),
        list([
          "Saytın işləməsi üçün istifadə olunan texniki xidmət təminatçıları ilə.",
          "Qanuni tələb olduqda səlahiyyətli dövlət qurumları ilə.",
          "Saytın təhlükəsizliyinin və qanuni fəaliyyətinin qorunması üçün zəruri hallarda."
        ])
      ),
      section("7. İstifadəçi hüquqları",
        paragraph("İstifadəçilər qüvvədə olan qanunvericiliyə uyğun olaraq:"),
        list([
          "Şəxsi məlumatları ilə tanış olmaq.",
          "Yanlış məlumatların düzəldilməsini tələb etmək.",
          "Məlumatlarının silinməsini tələb etmək.",
          "Müəyyən məlumatların işlənməsinə etiraz etmək hüquqlarına malik ola bilərlər."
        ]),
        paragraph("Bu tələblər üçün bizimlə əlaqə saxlaya bilərsiniz.")
      ),
      section("8. Uşaqların məxfiliyi",
        paragraph("GAMEEXORA şəxsi məlumatların qorunmasına xüsusi diqqət yetirir. Yaş məhdudiyyəti olan oyunlar barədə müvafiq məlumatlar göstərilə bilər. İstifadəçilər oyunların yaş reytinqlərini nəzərə almalıdırlar.")
      ),
      section("9. Məxfilik siyasətində dəyişikliklər",
        paragraph("GAMEEXORA bu Məxfilik Siyasətini zərurət yarandıqda yeniləyə bilər. Dəyişikliklər bu səhifədə dərc edildiyi tarixdən etibarən qüvvəyə minir.")
      ),
      section("10. Bizimlə əlaqə",
        paragraph("Məxfilik siyasəti, şəxsi məlumatların istifadəsi və ya məlumatların silinməsi ilə bağlı suallarınız üçün saytın Əlaqə bölməsindən bizə müraciət edə bilərsiniz.")
      ),
      section("11. Reklamlar və üçüncü tərəf texnologiyaları",
        paragraph("AdSense aktiv olduqda Google reklamları göstərmək və ölçmək, eləcə də sui-istifadənin qarşısını almaq üçün kukilərdən və ya oxşar texnologiyalardan istifadə edə və IP ünvanı, cihaz və brauzer məlumatları kimi texniki məlumatları emal edə bilər. Google və konfiqurasiya edilmiş razılıq idarəetmə platforması məlumatları öz məxfilik bildirişlərinə və tətbiq olunan qaydalara uyğun emal edə bilər."),
        paragraph("Fərdiləşdirilmiş reklam yalnız tələb olunan razılıq siqnalları Google tərəfindən sertifikatlaşdırılmış CMP vasitəsilə ötürüldükdə göstərilə bilər. CMP razılıq seçimlərini saxlayır; istifadəçilər saytın aşağı hissəsindəki reklam məxfiliyi ayarları keçidindən seçimləri yenidən aça və ya razılığı geri götürə bilərlər. AdSense və sayt konfiqurasiyası tamamlanmadıqda reklam skriptləri yüklənmir.")
      ),
      section("12. Canlı çat",
        paragraph("Canlı çat xidməti Tawk.to tərəfindən təqdim edilir. Çatda göndərdiyiniz mesajlar və əlaqə məlumatları, həmçinin xidmətin işləməsi üçün lazım olan texniki məlumatlar Tawk.to-nun öz məxfilik və kuki bildirişlərinə uyğun emal oluna bilər.")
      )
    ],
    slogan: "GAMEEXORA – Məxfiliyiniz bizim üçün önəmlidir."
  }
};
